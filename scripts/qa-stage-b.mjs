import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const screenshotsDir = process.env.PORTFOLIO_QA_DIR || path.join(rootDir, 'screenshots');
const baseUrl = process.env.PORTFOLIO_URL || 'http://127.0.0.1:5173/';
const browser = await chromium.launch({ headless: true });
const report = { baseUrl, checks: [], screenshots: [], errors: [], externalResourceFailures: [] };
const check = (name, passed, detail = '') => report.checks.push({ name, passed: Boolean(passed), detail });
await fs.mkdir(screenshotsDir, { recursive: true });

for (const viewport of [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
  { name: 'small-mobile', width: 320, height: 568 }
]) {
  const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height } });
  const page = await context.newPage();
  page.on('pageerror', (error) => report.errors.push({ viewport: viewport.name, message: error.message }));
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    const item = { viewport: viewport.name, message: message.text() };
    if (message.text().includes('ERR_NETWORK_ACCESS_DENIED')) report.externalResourceFailures.push(item);
    else report.errors.push(item);
  });
  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { level: 1 }).waitFor({ state: 'visible' });
  const measurements = await page.evaluate(() => ({
    documentWidth: document.documentElement.scrollWidth,
    bodyWidth: document.body.scrollWidth,
    illustrationLoaded: document.querySelector('#home .hero-art')?.naturalWidth > 0,
    mascotPresent: Boolean(document.querySelector('.hanging-mascot')),
    dockVisible: getComputedStyle(document.querySelector('.mobile-nav-dock')).display !== 'none',
    activeDockItem: Boolean(document.querySelector('.nav-active-indicator'))
  }));
  check(`${viewport.name}: illustration, mascot, dock and active indicator rendered`, measurements.illustrationLoaded && measurements.mascotPresent && measurements.activeDockItem && (viewport.width > 1023 || measurements.dockVisible), JSON.stringify(measurements));
  check(`${viewport.name}: no horizontal overflow`, measurements.documentWidth <= viewport.width && measurements.bodyWidth <= viewport.width, JSON.stringify(measurements));

  if (viewport.width === 1440) {
    const art = page.locator('.hero-art-wrap');
    const artBox = await art.boundingBox();
    await page.mouse.move(artBox.x + artBox.width * 0.8, artBox.y + artBox.height * 0.35);
    await page.waitForTimeout(180);
    const parallax = await page.locator('.hero-artwork').evaluate((element) => getComputedStyle(element).transform);
    check('hero illustration responds to pointer parallax', parallax !== 'none' && parallax !== '0px 0px', parallax);
    const card = page.locator('.project-card').first();
    await card.scrollIntoViewIfNeeded();
    const cardBox = await card.boundingBox();
    await page.mouse.move(cardBox.x + cardBox.width * 0.85, cardBox.y + cardBox.height * 0.2);
    await page.waitForTimeout(800);
    const tilt = await card.evaluate((element) => {
      const matrix = new DOMMatrixReadOnly(getComputedStyle(element).transform);
      return { transform: getComputedStyle(element).transform, tiltMagnitude: Math.abs(matrix.m13) + Math.abs(matrix.m23) };
    });
    check('project card follows pointer with spring tilt', tilt.tiltMagnitude > 0.001, JSON.stringify(tilt));
  }

  for (const theme of ['dark', 'light']) {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.mouse.move(0, 0);
    await page.waitForTimeout(250);
    const isLight = await page.locator('html').evaluate((element) => element.classList.contains('light-theme'));
    if (isLight !== (theme === 'light')) {
      await page.getByRole('button', { name: theme === 'light' ? 'Switch to light theme' : 'Switch to dark theme' }).click();
      await page.waitForTimeout(180);
    }
    if (viewport.width === 1440 || viewport.width === 390) {
      const fileName = `stage-b-${theme}-${viewport.name}.png`;
      await page.screenshot({ path: path.join(screenshotsDir, fileName), animations: 'disabled', style: '.nav-tooltip { opacity: 0 !important; }' });
      report.screenshots.push(fileName);
    }
  }

  if (viewport.width === 1440) {
    const firstCard = page.locator('.project-card').first();
    await firstCard.getByRole('button', { name: 'Details' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor({ state: 'visible', timeout: 5000 });
    const dialogOpened = await dialog.isVisible();
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'detached', timeout: 3000 });
    check('project card details remain keyboard accessible', dialogOpened && (await page.getByRole('dialog').count()) === 0, `opened=${dialogOpened}`);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  }
  await context.close();
}

const reducedContext = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
const reducedPage = await reducedContext.newPage();
await reducedPage.goto(baseUrl, { waitUntil: 'networkidle' });
const reduced = await reducedPage.evaluate(() => ({
  preference: matchMedia('(prefers-reduced-motion: reduce)').matches,
  mascotAnimation: getComputedStyle(document.querySelector('.mascot-swing')).animationDuration,
  steamAnimation: getComputedStyle(document.querySelector('.steam-layer')).animationDuration,
  scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior
}));
check('reduced motion disables decorative animation and smooth scrolling', reduced.preference && reduced.mascotAnimation === '0s' && reduced.steamAnimation === '0s' && reduced.scrollBehavior === 'auto', JSON.stringify(reduced));
await reducedContext.close();
await browser.close();

report.summary = {
  passed: report.checks.filter((item) => item.passed).length,
  failed: report.checks.filter((item) => !item.passed).length,
  errors: report.errors.length,
  externalResourceFailures: report.externalResourceFailures.length
};
await fs.writeFile(path.join(screenshotsDir, 'stage-b-qa-results.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
if (report.summary.failed || report.summary.errors) process.exitCode = 1;
