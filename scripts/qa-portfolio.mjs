import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptDir, '..');
const screenshotsDir = path.join(rootDir, 'screenshots');
const baseUrl = process.env.PORTFOLIO_URL || 'http://127.0.0.1:5173/';
const viewports = [
  { name: 'desktop', width: 1920, height: 1080, captureFullPage: true },
  { name: 'laptop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844, captureFullPage: true },
  { name: 'small-mobile', width: 320, height: 568 }
];

await fs.mkdir(screenshotsDir, { recursive: true });

const report = { baseUrl, startedAt: new Date().toISOString(), viewports: [], interactions: [], consoleErrors: [], pageErrors: [], requestFailures: [], externalLinks: [], reference: {} };
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ reducedMotion: 'no-preference' });

await context.addInitScript(() => {
  window.__toneCount = 0;
  window.__gainValues = [];
  const NativeAudioContext = window.AudioContext;
  if (!NativeAudioContext) return;
  window.AudioContext = class extends NativeAudioContext {
    createOscillator() {
      window.__toneCount += 1;
      return super.createOscillator();
    }

    createGain() {
      const gain = super.createGain();
      const originalSetValueAtTime = gain.gain.setValueAtTime.bind(gain.gain);
      gain.gain.setValueAtTime = (value, time) => {
        window.__gainValues.push(value);
        return originalSetValueAtTime(value, time);
      };
      const originalRampToValueAtTime = gain.gain.exponentialRampToValueAtTime.bind(gain.gain);
      gain.gain.exponentialRampToValueAtTime = (value, time) => {
        window.__gainValues.push(value);
        return originalRampToValueAtTime(value, time);
      };
      return gain;
    }
  };
});

function check(name, passed, detail = '') {
  report.interactions.push({ name, passed: Boolean(passed), detail });
}

async function openPage(viewport) {
  const page = await context.newPage();
  await page.setViewportSize({ width: viewport.width, height: viewport.height });
  page.on('console', (message) => {
    if (message.type() === 'error') report.consoleErrors.push({ viewport: viewport.name, message: message.text() });
  });
  page.on('pageerror', (error) => report.pageErrors.push({ viewport: viewport.name, message: error.message }));
  page.on('requestfailed', (request) => {
    report.requestFailures.push({ viewport: viewport.name, url: request.url(), error: request.failure()?.errorText });
  });
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await page.locator('h1').waitFor({ state: 'visible' });
  await page.waitForTimeout(450);
  await page.locator('#about img').evaluate(async (image) => { image.loading = 'eager'; await image.decode(); });
  return page;
}

for (const viewport of viewports) {
  const page = await openPage(viewport);
  const viewportResult = await page.evaluate(() => {
    const localAnchors = [...document.querySelectorAll('a[href^="#"]')].map((anchor) => anchor.getAttribute('href'));
    const missingAnchors = localAnchors.filter((href) => href && href !== '#' && !document.getElementById(decodeURIComponent(href.slice(1))));
    const images = [...document.images].map((image) => ({ src: image.currentSrc || image.src, complete: image.complete, width: image.naturalWidth }));
    return {
      viewport: { width: innerWidth, height: innerHeight },
      scrollY,
      heroLayout: (() => {
        const hero = document.querySelector('#home');
        const heading = document.querySelector('#home h1');
        const image = document.querySelector('#home img');
        const rect = (element) => {
          const box = element?.getBoundingClientRect();
          return box ? { top: Math.round(box.top + scrollY), left: Math.round(box.left), width: Math.round(box.width), height: Math.round(box.height), opacity: getComputedStyle(element).opacity } : null;
        };
        return { section: rect(hero), heading: rect(heading), image: rect(image) };
      })(),
      rootChildren: [...document.querySelector('#root').firstElementChild.children].map((element) => ({ tag: element.tagName, className: element.className, top: Math.round(element.getBoundingClientRect().top + scrollY), height: Math.round(element.getBoundingClientRect().height), position: getComputedStyle(element).position, marginTop: getComputedStyle(element).marginTop })),
      documentWidth: document.documentElement.scrollWidth,
      bodyWidth: document.body.scrollWidth,
      overflowCandidates: [...document.querySelectorAll('body *')].map((element) => {
        const rect = element.getBoundingClientRect();
        return { tag: element.tagName, className: typeof element.className === 'string' ? element.className : '', text: element.textContent?.trim().slice(0, 50), left: Math.round(rect.left), right: Math.round(rect.right), width: Math.round(rect.width), overflow: getComputedStyle(element).overflowX };
      }).filter((element) => element.right > innerWidth + 1 && element.width > 0).sort((a, b) => b.right - a.right).slice(0, 12),
      missingAnchors: [...new Set(missingAnchors)],
      brokenImages: images.filter((image) => !image.complete || image.width === 0),
      mascotVisible: Boolean(document.querySelector('.hanging-mascot')?.getClientRects().length),
      illustrationVisible: Boolean(document.querySelector('.hero-art')?.getClientRects().length),
      dockRect: (() => {
        const dock = document.querySelector('.desktop-nav-dock, .mobile-nav-dock');
        if (!dock) return null;
        const rect = dock.getBoundingClientRect();
        return { left: rect.left, right: rect.right, width: rect.width, bottom: rect.bottom };
      })(),
      mobileMenuButtonVisible: Boolean(document.querySelector('button[aria-controls="mobile-navigation"]')?.getClientRects().length),
      heatmapScrollContainerPresent: Boolean(document.querySelector('.overflow-x-auto .min-w-\\[720px\\]')),
      particleCanvas: (() => {
        const canvas = document.querySelector('.interactive-background');
        return canvas ? { width: canvas.width, height: canvas.height } : null;
      })()
    };
  });

  viewportResult.horizontalOverflow = viewportResult.documentWidth > viewport.width || viewportResult.bodyWidth > viewport.width;
  check(`${viewport.name}: hero begins at the page top`, viewportResult.heroLayout.section.top === 0, JSON.stringify({ sectionTop: viewportResult.heroLayout.section.top, rootChildren: viewportResult.rootChildren }));
  report.viewports.push({ name: viewport.name, ...viewportResult });

  if (viewport.captureFullPage) {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(screenshotsDir, `portfolio-${viewport.width}x${viewport.height}-hero.png`), fullPage: false, animations: 'disabled' });
    const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let scrollPosition = 0; scrollPosition < pageHeight; scrollPosition += Math.floor(viewport.height * 0.72)) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), scrollPosition);
      await page.waitForTimeout(130);
    }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(screenshotsDir, `portfolio-${viewport.width}x${viewport.height}.png`), fullPage: true, animations: 'disabled' });
  }

  if (viewport.width <= 1024) {
    const menuButton = page.getByRole('button', { name: 'Open navigation menu' });
    const menuInitiallyClosed = await menuButton.isVisible();
    await menuButton.click();
    const menuOpened = await page.getByRole('navigation', { name: 'Mobile navigation' }).isVisible();
    await page.getByRole('link', { name: 'Projects', exact: true }).first().click();
    await page.waitForTimeout(550);
    const menuClosedAfterSelection = await page.getByRole('navigation', { name: 'Mobile navigation' }).count() === 0;
    check(`${viewport.name}: mobile menu opens and closes on selection`, menuInitiallyClosed && menuOpened && menuClosedAfterSelection, `open=${menuOpened}, closed=${menuClosedAfterSelection}`);
  }

  await page.close();
}

const desktop = await openPage(viewports[0]);

const illustration = desktop.locator('#home .hero-art');
check('developer illustration is visible at desktop', await illustration.isVisible());
check('Cambodia local time and animated binary layer are present', await desktop.locator('#home time').count() === 1 && await desktop.locator('.interactive-binary').count() === 1);

const atmosphere = desktop.locator('.interactive-atmosphere');
const pointerBefore = await atmosphere.evaluate((element) => getComputedStyle(element).getPropertyValue('--pointer-x').trim());
const homeRect = await desktop.locator('#home').boundingBox();
await desktop.mouse.move(1700, 440);
await desktop.waitForTimeout(120);
const pointerAfter = await atmosphere.evaluate((element) => getComputedStyle(element).getPropertyValue('--pointer-x').trim());
check('cursor spotlight follows pointer', pointerBefore !== pointerAfter, `${pointerBefore} -> ${pointerAfter}; home=${JSON.stringify(homeRect)}`);

const profile = desktop.locator('#home .hero-art');
const profileBox = await profile.boundingBox();
await desktop.mouse.move(profileBox.x + profileBox.width * 0.2, profileBox.y + profileBox.height * 0.4);
await desktop.waitForTimeout(250);
const profileBefore = await profile.boundingBox();
const profileParentBefore = await profile.evaluate((element) => getComputedStyle(element).translate);
await desktop.mouse.move(profileBox.x + profileBox.width * 0.3, profileBox.y + profileBox.height * 0.4);
await desktop.waitForTimeout(100);
await desktop.mouse.move(profileBox.x + profileBox.width * 0.8, profileBox.y + profileBox.height * 0.6);
await desktop.waitForTimeout(260);
const profileAfter = await profile.boundingBox();
const profileParentAfter = await profile.evaluate((element) => getComputedStyle(element).translate);
check('hero profile parallax responds to cursor', Boolean(profileBefore && profileAfter && (Math.abs(profileAfter.x - profileBefore.x) > 0.5 || Math.abs(profileAfter.y - profileBefore.y) > 0.5 || profileParentBefore !== profileParentAfter)), `position ${JSON.stringify(profileBefore)} -> ${JSON.stringify(profileAfter)}; transform ${profileParentBefore} -> ${profileParentAfter}`);

const canvas = desktop.locator('.interactive-background');
const particleFrameBefore = await canvas.evaluate((element) => element.toDataURL());
await desktop.waitForTimeout(150);
const particleFrameAfter = await canvas.evaluate((element) => element.toDataURL());
check('particle canvas animates', particleFrameBefore !== particleFrameAfter);

const mascot = desktop.locator('.hanging-mascot');
check('hanging coffee mascot is visible', await mascot.isVisible());
const mascotBox = await mascot.boundingBox();
const mascotAngleBefore = await mascot.evaluate((element) => getComputedStyle(element).transform);
await desktop.mouse.move(mascotBox.x + mascotBox.width * 0.15, mascotBox.y + mascotBox.height * 0.55);
await desktop.waitForTimeout(250);
const mascotAngleAfter = await mascot.evaluate((element) => getComputedStyle(element).transform);
check('hanging mascot swings with a spring response', mascotAngleBefore !== mascotAngleAfter, `${mascotAngleBefore} -> ${mascotAngleAfter}`);

const dock = desktop.locator('.desktop-nav-dock');
const projectDockLink = dock.getByRole('link', { name: 'Projects' });
await projectDockLink.hover();
await desktop.waitForTimeout(100);
const hoverTransform = await projectDockLink.evaluate((element) => getComputedStyle(element).transform);
check('dock item responds to hover', hoverTransform !== 'none', hoverTransform);
await projectDockLink.click();
await desktop.waitForTimeout(900);
check('dock link scrolls to project section and becomes active', await desktop.evaluate(() => location.hash === '#projects') && await dock.getByRole('link', { name: 'Projects' }).getAttribute('aria-current') === 'location');

const projectsSection = desktop.locator('#projects');
await projectsSection.getByRole('button', { name: 'Mobile', exact: true }).click();
await desktop.waitForFunction(() => document.querySelector('#projects [aria-live="polite"]')?.textContent.trim() === '1 project');
await desktop.waitForFunction(() => document.querySelectorAll('#projects article').length === 1);
const mobileProjectCount = await projectsSection.locator('article').count();
check('project category filtering works', mobileProjectCount === 1, `Mobile filter rendered ${mobileProjectCount} cards`);
await projectsSection.getByRole('button', { name: 'All projects' }).click();
await projectsSection.getByRole('button', { name: 'Details' }).first().click();
const dialog = desktop.getByRole('dialog');
await dialog.waitFor({ state: 'visible', timeout: 5000 });
const dialogOpened = await dialog.isVisible();
await desktop.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Close project details');
const focusInsideDialog = await desktop.evaluate(() => document.activeElement?.getAttribute('aria-label') === 'Close project details');
await desktop.keyboard.press('Escape');
await dialog.waitFor({ state: 'detached', timeout: 1500 }).catch(() => {});
const dialogClosed = await desktop.getByRole('dialog').count() === 0;
check('project modal opens, receives focus, and closes with Escape', dialogOpened && focusInsideDialog && dialogClosed, `opened=${dialogOpened}, focused=${focusInsideDialog}, closed=${dialogClosed}, active=${await desktop.evaluate(() => document.activeElement?.outerHTML?.slice(0, 120))}`);

const html = desktop.locator('html');
await dock.getByRole('button', { name: 'Switch to light theme' }).click();
await desktop.waitForTimeout(400);
const lightThemeActive = await html.evaluate((element) => element.classList.contains('light-theme'));
const lightProjectBackground = await projectsSection.evaluate((element) => ({ color: getComputedStyle(element).backgroundColor, lightClass: document.documentElement.classList.contains('light-theme'), selectorMatches: element.matches('html.light-theme [class*="bg-[#090A0C]"]'), className: element.className, cssText: [...document.styleSheets].flatMap((sheet) => { try { return [...sheet.cssRules]; } catch { return []; } }).filter((rule) => rule.selectorText?.includes('bg-[#090A0C]')).map((rule) => rule.cssText) }));
await desktop.reload({ waitUntil: 'domcontentloaded' });
await desktop.locator('h1').waitFor({ state: 'visible' });
const lightThemePersisted = await desktop.locator('html').evaluate((element) => element.classList.contains('light-theme'));
await desktop.locator('.desktop-nav-dock').getByRole('button', { name: 'Switch to dark theme' }).click();
const darkThemeRestored = await desktop.locator('html').evaluate((element) => !element.classList.contains('light-theme'));
check('light/dark theme toggles and persists through reload', lightThemeActive && lightThemePersisted && darkThemeRestored, `light projects background=${JSON.stringify(lightProjectBackground)}`);

const soundToggle = desktop.locator('.desktop-nav-dock').getByRole('button', { name: 'Enable interface sounds' });
await soundToggle.click();
const enabledToneCount = await desktop.evaluate(() => window.__toneCount);
await desktop.locator('.desktop-nav-dock').getByRole('link', { name: 'Projects', exact: true }).click();
await desktop.waitForTimeout(150);
const playedToneCount = await desktop.evaluate(() => window.__toneCount);
const maxGain = await desktop.evaluate(() => Math.max(0, ...window.__gainValues));
await desktop.locator('.desktop-nav-dock').getByRole('button', { name: 'Mute interface sounds' }).click();
const mutedToneCount = await desktop.evaluate(() => window.__toneCount);
await desktop.locator('.desktop-nav-dock').getByRole('link', { name: 'About', exact: true }).click();
await desktop.waitForTimeout(150);
const countAfterMutedInteraction = await desktop.evaluate(() => window.__toneCount);
check('sound toggle enables UI tones and mute silences interactions', playedToneCount > enabledToneCount && countAfterMutedInteraction === mutedToneCount, `enabled=${enabledToneCount}, after mascot=${playedToneCount}, muted=${mutedToneCount}, after muted mascot=${countAfterMutedInteraction}`);
  check('UI tone gain remains quiet', maxGain > 0 && maxGain <= 0.05, `maximum gain=${maxGain}`);

const localLinkCheck = await desktop.evaluate(() => {
  const hrefs = [...new Set([...document.querySelectorAll('a[href^="#"]')].map((link) => link.getAttribute('href')).filter(Boolean))];
  return hrefs.filter((href) => href !== '#' && !document.getElementById(decodeURIComponent(href.slice(1))));
});
check('all in-page anchors resolve', localLinkCheck.length === 0, localLinkCheck.join(', '));

const contactFormResult = await desktop.locator('#contact form').evaluate((form) => {
  const requiredFields = [...form.querySelectorAll('[required]')].map((field) => field.name);
  const email = form.querySelector('input[type="email"]');
  email.value = 'not-an-email';
  const invalidEmailRejected = !email.checkValidity();
  email.value = 'visitor@example.com';
  return { requiredFields, invalidEmailRejected, validEmailAccepted: email.checkValidity() };
});
check('contact form validates required fields and email format', ['name', 'email', 'message'].every((field) => contactFormResult.requiredFields.includes(field)) && contactFormResult.invalidEmailRejected && contactFormResult.validEmailAccepted, JSON.stringify(contactFormResult));

const externalLinks = await desktop.locator('a[href^="http"]').evaluateAll((anchors) => [...new Set(anchors.map((anchor) => anchor.href))]);
for (const url of externalLinks) {
  try {
    const response = await context.request.get(url, { timeout: 12000, maxRedirects: 4 });
    report.externalLinks.push({ url, status: response.status(), ok: response.ok() });
  } catch (error) {
    report.externalLinks.push({ url, error: error.message, inconclusive: true });
  }
}

const reducedMotionPage = await context.newPage();
await reducedMotionPage.setViewportSize({ width: 390, height: 844 });
await reducedMotionPage.emulateMedia({ reducedMotion: 'reduce' });
await reducedMotionPage.goto(baseUrl, { waitUntil: 'domcontentloaded' });
await reducedMotionPage.locator('h1').waitFor({ state: 'visible' });
const reducedMotionResult = await reducedMotionPage.evaluate(async () => {
  const canvas = document.querySelector('.interactive-background');
  const frameOne = canvas.toDataURL();
  await new Promise((resolve) => setTimeout(resolve, 220));
  const frameTwo = canvas.toDataURL();
  return {
    preferenceDetected: matchMedia('(prefers-reduced-motion: reduce)').matches,
    scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
    mascotAnimationDuration: getComputedStyle(document.querySelector('.mascot-swing')).animationDuration,
    particleCanvasStatic: frameOne === frameTwo
  };
});
report.reducedMotion = reducedMotionResult;
check('reduced motion disables smooth scrolling and background animation', reducedMotionResult.preferenceDetected && reducedMotionResult.scrollBehavior === 'auto' && reducedMotionResult.particleCanvasStatic, JSON.stringify(reducedMotionResult));

try {
  const reference = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await reference.goto('https://www.seavik.site/', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await reference.locator('h1').first().waitFor({ state: 'visible', timeout: 15000 });
  await reference.waitForTimeout(800);
  await reference.screenshot({ path: path.join(screenshotsDir, 'reference-seavik-1920x1080.png'), fullPage: false });
  report.reference.desktop = { loaded: true, title: await reference.title() };
  await reference.setViewportSize({ width: 390, height: 844 });
  await reference.waitForTimeout(500);
  await reference.screenshot({ path: path.join(screenshotsDir, 'reference-seavik-390x844.png'), fullPage: false });
  report.reference.mobile = { captured: true };
  await reference.close();
} catch (error) {
  report.reference = { loaded: false, limitation: error.message };
}

await desktop.close();
await reducedMotionPage.close();
await context.close();
await browser.close();

report.finishedAt = new Date().toISOString();
report.summary = {
  checksPassed: report.interactions.filter((result) => result.passed).length,
  checksFailed: report.interactions.filter((result) => !result.passed).length,
  viewportOverflows: report.viewports.filter((result) => result.horizontalOverflow).map((result) => result.name),
  brokenImages: report.viewports.flatMap((result) => result.brokenImages.map((image) => `${result.name}: ${image.src}`)),
  consoleErrorCount: report.consoleErrors.length,
  pageErrorCount: report.pageErrors.length,
  failedExternalLinks: report.externalLinks.filter((link) => !link.ok && !link.inconclusive).map((link) => ({ url: link.url, status: link.status })),
  inconclusiveExternalLinks: report.externalLinks.filter((link) => link.inconclusive).map((link) => link.url)
};

await fs.writeFile(path.join(screenshotsDir, 'qa-results.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));

if (report.summary.checksFailed > 0 || report.summary.viewportOverflows.length > 0 || report.summary.brokenImages.length > 0 || report.pageErrors.length > 0) process.exitCode = 1;
