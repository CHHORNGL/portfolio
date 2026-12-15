import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const baseUrl = process.argv[2] || process.env.PORTFOLIO_URL || 'http://127.0.0.1:4173/';
const results = [];
const browser = await chromium.launch({ headless: true });

for (const viewport of [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 }
]) {
  const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
  const failedRequests = [];
  await page.addInitScript(() => {
    window.__lcp = 0;
    if ('PerformanceObserver' in window) {
      new PerformanceObserver((entries) => {
        for (const entry of entries.getEntries()) window.__lcp = entry.startTime;
      }).observe({ type: 'largest-contentful-paint', buffered: true });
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
      lcpMs: Math.round(window.__lcp || 0),
      localTransferBytes: resources.reduce((sum, entry) => sum + entry.transferSize, 0),
      localDecodedBytes: resources.reduce((sum, entry) => sum + entry.decodedBodySize, 0),
      resources: resources.map((entry) => ({ url: new URL(entry.name).pathname, transferBytes: entry.transferSize, decodedBytes: entry.decodedBodySize, durationMs: Math.round(entry.duration) })),
      heroImageBytes: resources.filter((entry) => /hero-developer/.test(entry.name)).reduce((sum, entry) => sum + entry.transferSize, 0),
      fontsLoaded: document.fonts.status === 'loaded'
    };
  });
  results.push({ viewport: viewport.name, url: baseUrl, ...metrics, failedRequests });
  await page.close();
}

await browser.close();
console.log(JSON.stringify(results, null, 2));
await fs.writeFile(path.join(root, 'screenshots', `performance-${new URL(baseUrl).port || 'default'}.json`), JSON.stringify(results, null, 2));
