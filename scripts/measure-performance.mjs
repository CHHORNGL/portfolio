import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const baseUrl = process.argv[2] || process.env.PORTFOLIO_URL || 'http://127.0.0.1:4173/';
const results = [];
// Chrome frame delivery is measured independently of the sprites' intentional
// held frames. Sample both busy scenes without the overhead of video capture.
async function sampleFrames(page) {
  return page.evaluate(() => new Promise(resolve => {
    const intervals = [];
    let first;
    let last;
    function sample(now) {
      if (first === undefined) first = now;
      if (last !== undefined) intervals.push(now - last);
      last = now;
      if (now - first < 5000) {
        requestAnimationFrame(sample);
        return;
      }
      const sorted = [...intervals].sort((a, b) => a - b);
      resolve({
        seconds: +( (now - first) / 1000 ).toFixed(2),
        fps: +(1000 * intervals.length / (now - first)).toFixed(1),
        p95FrameMs: +sorted[Math.floor(sorted.length * .95)].toFixed(1),
        framesOver50Ms: intervals.filter(ms => ms > 50).length
      });
    }
    requestAnimationFrame(sample);
  }));
}
const browser = await chromium.launch({ headless: true });

for (const viewport of [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 }
]) {
  const mobile = viewport.name === 'mobile';
  const page = await browser.newPage({
    viewport: { width: viewport.width, height: viewport.height },
    isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2.75 : 1
  });
  if (mobile) {
    const session = await page.context().newCDPSession(page);
    await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  }
  const failedRequests = [];
  await page.addInitScript(() => {
    window.__lcp = 0;
    window.__cls = 0;
    if ('PerformanceObserver' in window) {
      new PerformanceObserver((entries) => {
        for (const entry of entries.getEntries()) {
          window.__lcp = entry.startTime;
          window.__lcpElement = entry.element?.tagName;
        }
      }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver(entries => {
        for (const entry of entries.getEntries()) if (!entry.hadRecentInput) window.__cls += entry.value;
      }).observe({ type: 'layout-shift', buffered: true });
    }
  });
  page.on('requestfailed', (request) => failedRequests.push({ url: request.url(), reason: request.failure()?.errorText }));
  await page.goto(baseUrl, { waitUntil: 'networkidle', timeout: 30000 });
  await page.getByRole('heading', { level: 1 }).waitFor({ state: 'visible' });
  await page.waitForTimeout(500);
  const metrics = await page.evaluate(() => {
    const navigation = performance.getEntriesByType('navigation')[0];
    const resources = performance.getEntriesByType('resource').filter((entry) => entry.name.startsWith(location.origin));
    const paint = performance.getEntriesByType('paint');
    return {
      domContentLoadedMs: Math.round(navigation.domContentLoadedEventEnd),
      loadEventMs: Math.round(navigation.loadEventEnd),
      firstContentfulPaintMs: Math.round(paint.find((entry) => entry.name === 'first-contentful-paint')?.startTime || 0),
      timeToFirstByteMs: Math.round(navigation.responseStart),
      localTransferBytes: resources.reduce((sum, entry) => sum + entry.transferSize, 0),
      localDecodedBytes: resources.reduce((sum, entry) => sum + entry.decodedBodySize, 0),
      resources: resources.map((entry) => ({ url: new URL(entry.name).pathname, transferBytes: entry.transferSize, decodedBytes: entry.decodedBodySize, durationMs: Math.round(entry.duration) })),
      heroImageBytes: resources.filter((entry) => /hero-developer/.test(entry.name)).reduce((sum, entry) => sum + entry.transferSize, 0),
      fontsLoaded: document.fonts.status === 'loaded'
    };
  });
  const heroFrames = await sampleFrames(page);
  const largestPaint = await page.evaluate(() => ({
    lcpMs: Math.round(window.__lcp),
    lcpElement: window.__lcpElement
  }));
  await page.locator('.pixel-workshop').evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForTimeout(400);
  const workshopFrames = await sampleFrames(page);
  const layoutShift = await page.evaluate(() => window.__cls);
  results.push({
    viewport: viewport.name, url: baseUrl, ...metrics, ...largestPaint, failedRequests,
    cpuThrottle: mobile ? 4 : 1, deviceScaleFactor: mobile ? 2.75 : 1,
    heroFrames, workshopFrames, layoutShift
  });
  await page.close();
}

await browser.close();
console.log(JSON.stringify(results, null, 2));
await fs.writeFile(path.join(root, 'screenshots', `performance-${new URL(baseUrl).port || 'default'}.json`), JSON.stringify(results, null, 2));
