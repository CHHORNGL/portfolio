import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptDir, '..');
const screenshotsDir = process.env.PORTFOLIO_QA_DIR || path.join(rootDir, 'screenshots');
const baseUrl = process.env.PORTFOLIO_URL || 'http://127.0.0.1:5173/';
const viewports = [
  { name: 'wide-desktop', width: 1920, height: 1080 },
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
  { name: 'small-mobile', width: 320, height: 568 }
];
const result = { baseUrl, viewports: [], interactionChecks: [], consoleErrors: [], externalResourceFailures: [], pageErrors: [], requestFailures: [] };
const browser = await chromium.launch({ headless: true });
await fs.mkdir(screenshotsDir, { recursive: true });

function check(name, passed, detail = '') {
  result.interactionChecks.push({ name, passed: Boolean(passed), detail });
}

for (const viewport of viewports) {
  const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.on('console', (message) => {
    if (message.type() === 'error') {
      const issue = { viewport: viewport.name, message: message.text() };
      if (message.text().includes('ERR_NETWORK_ACCESS_DENIED')) result.externalResourceFailures.push(issue);
      else result.consoleErrors.push(issue);
    }
  });
  page.on('pageerror', (error) => result.pageErrors.push({ viewport: viewport.name, message: error.message }));
  page.on('requestfailed', (request) => result.requestFailures.push({ viewport: viewport.name, url: request.url(), error: request.failure()?.errorText }));
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { level: 1 }).waitFor({ state: 'visible' });
  await page.waitForTimeout(300);
  await page.locator('#about img').evaluate(async (image) => { image.loading = 'eager'; await image.decode(); });

  const measurements = await page.evaluate(() => {
    const image = document.querySelector('#home img');
    const dock = document.querySelector('.mobile-nav-dock');
    const dockBox = dock?.getBoundingClientRect();
    return {
      width: innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      bodyWidth: document.body.scrollWidth,
      illustrationLoaded: Boolean(image?.complete && image.naturalWidth > 0),
      illustrationNaturalWidth: image?.naturalWidth || 0,
      profileLoaded: Boolean(document.querySelector('#about img')?.complete && document.querySelector('#about img')?.naturalWidth > 0),
      projectImmediatelyAfterHero: document.querySelector('#home')?.nextElementSibling?.id === 'projects',
      dock: dockBox ? { left: Math.round(dockBox.left), right: Math.round(dockBox.right), top: Math.round(dockBox.top), bottom: Math.round(dockBox.bottom), width: Math.round(dockBox.width) } : null,
      dockVisible: Boolean(dock && getComputedStyle(dock).display !== 'none'),
      brokenAnchors: [...document.querySelectorAll('a[href^="#"]')]
        .map((anchor) => anchor.getAttribute('href'))
        .filter((href) => href && href !== '#' && !document.getElementById(decodeURIComponent(href.slice(1))))
    };
  });
  measurements.horizontalOverflow = measurements.documentWidth > viewport.width || measurements.bodyWidth > viewport.width;
  measurements.dockWithinViewport = !measurements.dockVisible || (measurements.dock.left >= 0 && measurements.dock.right <= viewport.width && measurements.dock.bottom <= viewport.height);
  result.viewports.push({ name: viewport.name, ...measurements });
  check(`${viewport.name}: no horizontal overflow`, !measurements.horizontalOverflow, `body=${measurements.bodyWidth}, document=${measurements.documentWidth}, viewport=${viewport.width}`);
  check(`${viewport.name}: hero art and portrait loaded`, measurements.illustrationLoaded && measurements.profileLoaded, `hero=${measurements.illustrationNaturalWidth}, portrait=${measurements.profileLoaded}`);
  check(`${viewport.name}: Projects follows hero and anchors resolve`, measurements.projectImmediatelyAfterHero && measurements.brokenAnchors.length === 0, JSON.stringify(measurements.brokenAnchors));
  if (viewport.width <= 1023) check(`${viewport.name}: bottom dock fits viewport`, measurements.dockWithinViewport, JSON.stringify(measurements.dock));

  for (const theme of ['dark', 'light']) {
    const currentTheme = await page.locator('html').evaluate((element) => element.classList.contains('light-theme') ? 'light' : 'dark');
    if (currentTheme !== theme) {
      await page.getByRole('button', { name: currentTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme' }).click();
      await page.waitForTimeout(120);
    }
    await page.mouse.move(0, 0);
    await page.screenshot({
      path: path.join(screenshotsDir, `stage-a-${theme}-${viewport.width}x${viewport.height}.png`),
      animations: 'disabled'
    });
  }

  if ([1440, 390].includes(viewport.width)) {
    for (const theme of ['dark', 'light']) {
      const currentTheme = await page.locator('html').evaluate((element) => element.classList.contains('light-theme') ? 'light' : 'dark');
      if (currentTheme !== theme) await page.getByRole('button', { name: currentTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme' }).click();
      for (let y = 0; y < await page.evaluate(() => document.documentElement.scrollHeight); y += Math.floor(viewport.height * 0.72)) {
        await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
        await page.waitForTimeout(55);
      }
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await page.mouse.move(0, 0);
      await page.waitForTimeout(120);
      await page.screenshot({ path: path.join(screenshotsDir, `stage-a-${theme}-${viewport.width}x${viewport.height}-full.png`), fullPage: true, animations: 'disabled' });
    }
  }

  if (viewport.width <= 1023) {
    const menuButton = page.getByRole('button', { name: 'Open navigation menu' });
    await menuButton.click();
    const menuOpened = await page.getByRole('navigation', { name: 'Mobile navigation' }).isVisible();
    await page.keyboard.press('Escape');
    const menuClosed = await page.getByRole('navigation', { name: 'Mobile navigation' }).count() === 0;
    check(`${viewport.name}: mobile menu opens and closes with Escape`, menuOpened && menuClosed, `opened=${menuOpened}, closed=${menuClosed}`);
  }
  await context.close();
}

const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const page = await context.newPage();
page.on('console', (message) => {
  if (message.type() !== 'error') return;
  const issue = { viewport: 'interaction', message: message.text() };
  if (message.text().includes('ERR_NETWORK_ACCESS_DENIED')) result.externalResourceFailures.push(issue);
  else result.consoleErrors.push(issue);
});
page.on('pageerror', (error) => result.pageErrors.push({ viewport: 'interaction', message: error.message }));
await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
await page.getByRole('heading', { level: 1 }).waitFor({ state: 'visible' });
await page.locator('#projects').scrollIntoViewIfNeeded();
await page.locator('#projects').getByRole('button', { name: 'Mobile', exact: true }).click();
await page.waitForFunction(() => document.querySelectorAll('#projects article').length === 1);
const filteredCount = await page.locator('#projects article').count();
check('project category filter works', filteredCount === 1, `Mobile filter rendered ${filteredCount} project(s)`);
await page.getByRole('button', { name: 'All projects' }).click();
await page.getByRole('button', { name: 'Details' }).first().click();
const dialog = page.getByRole('dialog');
await dialog.waitFor({ state: 'visible' });
await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Close project details');
const focusInside = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') === 'Close project details');
await page.keyboard.press('Escape');
await dialog.waitFor({ state: 'detached' });
check('project details modal opens, receives focus, and closes with Escape', focusInside && await page.getByRole('dialog').count() === 0, `focus returned to close control=${focusInside}`);

const formFields = await page.locator('#contact form [required]').evaluateAll((elements) => elements.map((element) => element.name));
const contactLinksPresent = await page.locator('#contact a[href^="mailto:"]').count() > 0;
const emailValidation = await page.locator('#contact input[type="email"]').evaluate((element) => {
  element.value = 'not-an-email';
  const invalidRejected = !element.checkValidity();
  element.value = 'reviewer@example.com';
  return { invalidRejected, validAccepted: element.checkValidity() };
});
check('contact controls validate fields and retain direct email link', ['name', 'email', 'message'].every((field) => formFields.includes(field)) && contactLinksPresent && emailValidation.invalidRejected && emailValidation.validAccepted, JSON.stringify({ formFields, contactLinksPresent, emailValidation }));
const themeButton = page.getByRole('button', { name: 'Switch to light theme' });
await themeButton.click();
const themeChanged = await page.locator('html').evaluate((element) => element.classList.contains('light-theme'));
await page.reload({ waitUntil: 'domcontentloaded' });
await page.getByRole('heading', { level: 1 }).waitFor({ state: 'visible' });
const themePersisted = await page.locator('html').evaluate((element) => element.classList.contains('light-theme'));
check('dark/light theme toggles and persists', themeChanged && themePersisted, `changed=${themeChanged}, persisted=${themePersisted}`);

await context.close();
await browser.close();
result.summary = {
  checksPassed: result.interactionChecks.filter((item) => item.passed).length,
  checksFailed: result.interactionChecks.filter((item) => !item.passed).length,
  viewportOverflows: result.viewports.filter((item) => item.horizontalOverflow).map((item) => item.name),
  consoleErrorCount: result.consoleErrors.length,
  pageErrorCount: result.pageErrors.length,
  requestFailureCount: result.requestFailures.length,
  externalResourceFailureCount: result.externalResourceFailures.length
};
await fs.writeFile(path.join(screenshotsDir, 'stage-a-qa-results.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
if (result.summary.checksFailed || result.summary.viewportOverflows.length || result.summary.pageErrorCount || result.summary.consoleErrorCount) process.exitCode = 1;
