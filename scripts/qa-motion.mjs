// Run against a local server with PORTFOLIO_URL. Pass --record to save WebM clips.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const url = process.env.PORTFOLIO_URL || 'http://127.0.0.1:5173/';
const output = fileURLToPath(new URL('../screenshots/studio/', import.meta.url));
const record = process.argv.includes('--record');
const browser = await chromium.launch();
const results = [];
await fs.mkdir(output, { recursive: true });

async function dragMascot(page, touch, cancel = false) {
  const button = page.getByRole('button', { name: 'Play with the hanging Clawd' });
  await button.scrollIntoViewIfNeeded();
  const box = await button.boundingBox();
  const x = Math.round(box.x + box.width / 2);
  const y = Math.round(box.y + box.height / 2);
  const initialScroll = await page.evaluate(() => window.scrollY);
  // Use real browser touch input, including implicit pointer capture.
  const session = touch ? await page.context().newCDPSession(page) : null;
  if (touch) {
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - 46, y: y + 8 }] });
  } else {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 46, y + 8, { steps: 8 });
  }
  const angle = () => page.locator('.hanging-mascot').evaluate(el =>
    new DOMMatrixReadOnly(getComputedStyle(el).transform).b);
  await page.waitForFunction(() => new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.hanging-mascot')).transform).b > .25);
  if (touch) {
    await session.send('Input.dispatchTouchEvent', { type: cancel ? 'touchCancel' : 'touchEnd', touchPoints: [] });
    await session.detach();
  } else {
    await page.mouse.up();
  }
  assert.equal(await button.getAttribute('data-greeting'), 'false', 'A drag does not trigger a tap');
  assert.equal(await page.evaluate(() => window.scrollY), initialScroll);
  await page.waitForFunction(() => new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.hanging-mascot')).transform).b < -.015);
  await page.waitForTimeout(1400);
  assert.ok(Math.abs(await angle()) < .035, 'Released mascot settles at its anchor');
  assert.equal(await button.getAttribute('data-greeting'), 'false');
}

async function observeActions(locator, key, duration) {
  return locator.evaluate((el, { key, duration }) => new Promise(resolve => {
    const actions = new Set();
    const sample = () => el.dataset[key]?.split('/').forEach(action => actions.add(action));
    const observer = new MutationObserver(sample);
    observer.observe(el, { attributes: true, attributeFilter: ['data-' + key] });
    sample();
    setTimeout(() => { observer.disconnect(); resolve([...actions]); }, duration);
  }), { key, duration });
}

async function checkDevice(name, width, height) {
  const touch = name !== 'desktop';
  const videoEnabled = record && name !== 'tablet';
  const context = await browser.newContext({
    viewport: { width, height }, isMobile: touch, hasTouch: touch,
    recordVideo: videoEnabled ? { dir: os.tmpdir(), size: { width, height } } : undefined
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  await page.goto(url);
  await page.locator('.hero-art').evaluate(el => el.decode());
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(950);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.equal(await page.locator('.hero-art-layer').count(), 2);
  assert.equal(await page.evaluate(() => performance.getEntriesByType('resource')
    .filter(r => r.name.includes('hero-developer') && r.name.endsWith('.webp')).length), 1);
  assert.equal(await page.locator('.circuit-wire').count(), 11);
  const headingY = (await page.locator('.project-heading h2').boundingBox()).y;
  assert.ok(headingY < height, 'Selected projects appears in the initial viewport');
  const logoBox = await page.locator('.brand-mark').boundingBox();
  const mascotBox = await page.locator('.mascot-touch').boundingBox();
  assert.ok(Math.abs(logoBox.x - mascotBox.x) < 20 && mascotBox.y - logoBox.y < 85);
  const stagger = await page.locator('.hero-copy > *').evaluateAll(elements =>
    elements.map(el => parseFloat(getComputedStyle(el).animationDelay)));
  assert.ok(stagger.every((n, i) => !i || n > stagger[i - 1]));
  await page.screenshot({ path: path.join(output, `dark-${name}.png`) });
  const headingPet = page.getByRole('button', { name: 'Wave to the heading Clawd' });
  const headingSprite = headingPet.locator('canvas');
  const side = page.getByRole('link', { name: 'Open the project workshop' });
  assert.equal(await side.getAttribute('href'), '#projects');
  assert.equal(await page.locator('h1').innerText(), 'CHHORNG.');
  if (videoEnabled) {
    const [perches, sideActions, ropeActions] = await Promise.all([
      observeActions(headingSprite, 'action', 29000),
      observeActions(side.locator('canvas'), 'action', 29000),
      observeActions(page.locator('.mascot-touch canvas'), 'action', 29000)
    ]);
    for (const action of ['walk', 'jump', 'sleep', 'sit']) assert.ok(perches.includes(action), action);
    for (const action of ['wave', 'climb', 'jump']) assert.ok(sideActions.includes(action), action);
    assert.ok(ropeActions.includes('climb') && ropeActions.includes('wave'));
  }
  await headingPet.press('Enter');
  await page.waitForFunction(() => document.querySelector('.heading-clawd canvas').dataset.action === 'wave');
  await page.getByRole('button', { name: 'Pause animations' }).click();
  await page.waitForTimeout(150);
  const resting = await headingSprite.evaluate(el => el.toDataURL());
  const plane = page.locator('.paper-plane');
  const distance = await plane.evaluate(el => getComputedStyle(el).offsetDistance);
  await page.waitForTimeout(300);
  assert.equal(await headingSprite.evaluate(el => el.toDataURL()), resting);
  assert.equal(await plane.evaluate(el => getComputedStyle(el).offsetDistance), distance);
  await page.getByRole('button', { name: 'Resume animations' }).click();
  if (!touch) {
    await page.locator('.hero-art-wrap').hover({ position: { x: 30, y: 35 } });
    await page.waitForTimeout(220);
    assert.notEqual(await page.locator('.hero-artwork').evaluate(el => getComputedStyle(el).transform), 'none');
  }
  const mascot = page.locator('.mascot-touch');
  await dragMascot(page, touch);
  if (touch) {
    await dragMascot(page, true, true);
    await mascot.tap();
  } else {
    await mascot.focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => Math.abs(new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.mascot-touch')).transform).m42) > 1);
    const cta = page.locator('.magnetic-button').first();
    await cta.hover({ position: { x: 8, y: 12 } });
    assert.ok(parseFloat(await cta.evaluate(el => el.style.getPropertyValue('--magnetic-x'))) < 0);
  }
  assert.equal(await mascot.getAttribute('data-greeting'), 'true');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await page.mouse.move(0, 0);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(output, `light-${name}.png`) });
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  assert.equal(await page.getByRole('link', { name: 'View projects' }).getAttribute('href'), '#projects');
  await side.click();
  await page.waitForURL('**/#projects');
  await page.waitForTimeout(850);
  await page.mouse.move(0, 0);
  await page.screenshot({ path: path.join(output, `projects-${name}.png`) });

  const world = page.locator('.pixel-workshop');
  const frame = () => world.evaluate(el => el.toDataURL());
  await world.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForTimeout(200);
  const firstFrame = await frame();
  await page.waitForTimeout(350);
  assert.notEqual(await frame(), firstFrame);
  if (videoEnabled) {
    const actions = await observeActions(world, 'actions', 26500);
    for (const action of ['type', 'run', 'walk', 'carry', 'hunt', 'climb', 'build', 'repair', 'sleep', 'cheer']) {
      assert.ok(actions.includes(action), 'Workshop action: ' + action);
    }
  }
  if (name === 'desktop') {
    await world.screenshot({ path: path.join(output, 'workshop.png') });
    const card = page.locator('.project-card').first();
    await card.hover({ position: { x: 28, y: 55 } });
    assert.ok(await card.evaluate(el => !!el.style.getPropertyValue('--spotlight-x')));
  }
  await page.locator('#about').evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
  await page.waitForFunction(() => document.querySelector('#home').dataset.motionPaused === 'true');
  const dock = page.locator(touch ? '.mobile-nav-dock' : '.desktop-nav-dock');
  await dock.locator('a[href="#about"][aria-current="location"] .nav-active-indicator').waitFor();
  assert.equal(await page.locator('.terminal-layer').evaluate(el => getComputedStyle(el).animationPlayState), 'paused');
  const paused = await frame();
  await page.waitForTimeout(350);
  assert.equal(await frame(), paused);
  await page.getByRole('button', { name: 'Pause animations' }).click();
  await page.waitForFunction(() => document.documentElement.hasAttribute('data-still'));
  assert.equal(await page.locator('.terminal-layer').isVisible(), false);
  await page.getByRole('button', { name: 'Resume animations' }).click();
  await page.waitForFunction(() => !document.documentElement.hasAttribute('data-still'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await world.scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  const still = await frame();
  await page.waitForTimeout(350);
  assert.equal(await frame(), still);
  assert.equal(await page.locator('.terminal-layer').isVisible(), false);
  await mascot.scrollIntoViewIfNeeded();
  await mascot.press('Space');
  assert.equal(await mascot.getAttribute('data-greeting'), 'true');
  assert.equal(await page.locator('.hanging-mascot').evaluate(el => getComputedStyle(el).transform), 'none');
  if (touch) {
    await page.getByRole('button', { name: 'Open navigation menu' }).tap();
    await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'Projects' }).tap();
    assert.equal(await page.locator('#mobile-navigation').count(), 0);
  }
  await page.getByRole('button', { name: 'Mobile', exact: true }).click();
  assert.equal(await page.locator('.project-card').count(), 1);
  await page.getByRole('button', { name: 'Details' }).first().click();
  await page.getByRole('dialog').waitFor();
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Close project details');
  await page.keyboard.press('Shift+Tab');
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Close details');
  assert.ok(await page.locator('#root').evaluate(el => el.inert));
  await page.keyboard.press('Escape');
  await page.getByRole('dialog').waitFor({ state: 'detached' });
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-haspopup')), 'dialog');
  const video = page.video();
  await context.close();
  if (video) {
    await video.saveAs(path.join(output, `motion-${name}.webm`));
    await video.delete();
  }
  assert.deepEqual(errors, []);
  results.push({ device: name, width, height, touch, projectsHeadingY: Math.round(headingY), errors, passed: true });
  console.log(`${name} passed`);
}

try {
  await checkDevice('desktop', 1440, 900);
  await checkDevice('tablet', 768, 1024);
  await checkDevice('mobile', 390, 844);
  await fs.writeFile(path.join(output, 'playwright.json'), JSON.stringify(results, null, 2) + '\n');
} finally {
  await browser.close();
}
