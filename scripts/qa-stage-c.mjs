import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const baseUrl = process.env.PORTFOLIO_URL || 'http://127.0.0.1:5173/';
const output = process.env.PORTFOLIO_QA_DIR || path.join(root, 'screenshots');
await fs.mkdir(output, { recursive: true });
const report = { baseUrl, checks: [], externalRequests: [], errors: [] };
const check = (name, passed, detail = '') => report.checks.push({ name, passed: Boolean(passed), detail });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
page.on('pageerror', (error) => report.errors.push(error.message));
page.on('request', (request) => {
  if (new URL(request.url()).origin !== new URL(baseUrl).origin) report.externalRequests.push(request.url());
});
await page.route('https://github-contributions-api.jogruber.de/**', (route) => route.fulfill({
  status: 200,
  contentType: 'application/json',
  body: JSON.stringify({ contributions: [
    { date: '2026-01-01', count: 1, level: 1 },
    { date: '2026-01-02', count: 2, level: 2 }
  ] })
}));

await page.goto(baseUrl, { waitUntil: 'networkidle' });
await page.getByRole('heading', { level: 1 }).waitFor({ state: 'visible' });
await page.evaluate(() => document.fonts.ready);
const seo = await page.evaluate(() => {
  const person = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent);
  return {
    title: document.title,
    description: document.querySelector('meta[name="description"]')?.content,
    ogTitle: document.querySelector('meta[property="og:title"]')?.content,
    ogImage: document.querySelector('meta[property="og:image"]')?.content,
    twitterCard: document.querySelector('meta[name="twitter:card"]')?.content,
    person,
    localFonts: {
      inter: document.fonts.check('400 16px Inter'),
      display: document.fonts.check('600 32px "Space Grotesk"'),
      mono: document.fonts.check('400 12px "JetBrains Mono"')
    },
    images: [...document.images].map((image) => ({ src: image.currentSrc, alt: image.alt, loading: image.loading, width: image.naturalWidth }))
  };
});
check('page metadata and Person JSON-LD are complete', seo.title.includes('Chea Cheavchhorng') && seo.description.length > 80 && seo.ogTitle === seo.title && seo.twitterCard === 'summary_large_image' && seo.person['@type'] === 'Person' && seo.person.name === 'Chea Cheavchhorng', JSON.stringify(seo));
check('approved fonts load locally with no Google Fonts request', Object.values(seo.localFonts).every(Boolean) && !report.externalRequests.some((url) => url.includes('fonts.googleapis.com') || url.includes('fonts.gstatic.com')), JSON.stringify(seo.localFonts));
check('responsive WebP hero renders with a descriptive alt', seo.images.some((image) => image.src.includes('hero-developer') && image.src.endsWith('.webp') && image.width >= 530 && image.alt.length > 25), JSON.stringify(seo.images));
check('below-fold portrait uses native lazy loading', seo.images.some((image) => image.alt.includes('portrait') && image.loading === 'lazy'), JSON.stringify(seo.images));
const socialImageResponse = await context.request.get(new URL('/og-portfolio.png', baseUrl).href);
check('Open Graph share image is served', socialImageResponse.ok() && (await socialImageResponse.body()).byteLength > 100_000, `status=${socialImageResponse.status()}`);

await page.locator('.github-section').scrollIntoViewIfNeeded();
await page.getByText('LIVE DATA', { exact: true }).waitFor({ state: 'visible' });
const cacheAfterFirstLoad = await page.evaluate(() => JSON.parse(localStorage.getItem('portfolio-github-contributions-v1') || 'null'));
check('GitHub grid loads only near view and caches normalized live data', cacheAfterFirstLoad?.contributions?.length === 2 && report.externalRequests.filter((url) => url.includes('github-contributions-api')).length === 1, JSON.stringify({ cache: cacheAfterFirstLoad, externalRequests: report.externalRequests }));

await page.reload({ waitUntil: 'networkidle' });
await page.locator('.github-section').scrollIntoViewIfNeeded();
await page.getByText('LIVE DATA', { exact: true }).waitFor({ state: 'visible' });
check('fresh GitHub cache prevents a repeat API request', report.externalRequests.filter((url) => url.includes('github-contributions-api')).length === 1, JSON.stringify(report.externalRequests));

const externalLinks = await page.locator('a[target="_blank"]').evaluateAll((links) => links.map((link) => ({ href: link.href, rel: link.rel })));
check('new-tab links use HTTPS and protect the opener', externalLinks.length > 0 && externalLinks.every((link) => link.href.startsWith('https://') && /\bnoopener\b/.test(link.rel) && /\bnoreferrer\b/.test(link.rel)), JSON.stringify(externalLinks));

const vercel = JSON.parse(await fs.readFile(path.join(root, 'vercel.json'), 'utf8'));
const headers = vercel.headers.find((entry) => entry.source === '/(.*)')?.headers || [];
const csp = headers.find((header) => header.key === 'Content-Security-Policy')?.value || '';
const fontCache = vercel.headers.find((entry) => entry.source === '/fonts/(.*)')?.headers.find((header) => header.key === 'Cache-Control')?.value || '';
const robots = await fs.readFile(path.join(root, 'public/robots.txt'), 'utf8');
check('Vercel security headers and CSP include required restrictions', ['X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy', 'Permissions-Policy'].every((name) => headers.some((header) => header.key === name)) && csp.includes("default-src 'self'") && csp.includes("frame-ancestors 'none'") && csp.includes("object-src 'none'") && csp.includes('github-contributions-api.jogruber.de'), csp);
check('self-hosted fonts receive long-lived immutable caching', fontCache.includes('max-age=31536000') && fontCache.includes('immutable'), fontCache);
check('robots allows public portfolio crawling', /User-agent:\s*\*/i.test(robots) && /Allow:\s*\//i.test(robots), robots.trim());

const cspPage = await context.newPage();
const cspViolations = [];
cspPage.on('console', (message) => {
  if (message.type() === 'error' && /Content Security Policy|Refused to/.test(message.text())) cspViolations.push(message.text());
});
await cspPage.route(new URL('/', baseUrl).href, async (route) => {
  const response = await route.fetch();
  const localTestCsp = csp.replace(/;\s*upgrade-insecure-requests\s*$/i, '');
  await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': localTestCsp } });
});
await cspPage.goto(baseUrl, { waitUntil: 'networkidle' });
await cspPage.getByRole('heading', { level: 1 }).waitFor({ state: 'visible' });
check('CSP permits the local app without blocking required assets', cspViolations.length === 0, JSON.stringify(cspViolations));
await cspPage.close();

const savedSiteUrl = process.env.VITE_SITE_URL;
process.env.VITE_SITE_URL = 'https://portfolio.example.test';
const viteConfigFactory = (await import('../vite.config.js')).default;
const configuredBuild = await viteConfigFactory({ mode: 'production', command: 'build' });
if (savedSiteUrl === undefined) delete process.env.VITE_SITE_URL;
else process.env.VITE_SITE_URL = savedSiteUrl;
const seoPlugin = configuredBuild.plugins.find((plugin) => plugin.name === 'production-seo-assets');
const emittedAssets = [];
const transformedHtml = seoPlugin.transformIndexHtml('<head></head><meta property="og:image" content="/og-portfolio.png"><meta name="twitter:image" content="/og-portfolio.png">');
seoPlugin.generateBundle.call({ emitFile: (asset) => emittedAssets.push(asset) });
check('production-domain config injects canonical and absolute social URLs and sitemap', transformedHtml.includes('rel="canonical" href="https://portfolio.example.test/"') && (transformedHtml.match(/https:\/\/portfolio\.example\.test\/og-portfolio\.png/g) || []).length === 2 && emittedAssets.some((asset) => asset.fileName === 'sitemap.xml' && asset.source.includes('https://portfolio.example.test/')), transformedHtml);

report.screenshots = [];
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
await page.mouse.move(0, 0);
await page.screenshot({ path: path.join(output, 'stage-c-dark-desktop.png'), animations: 'disabled', style: '.nav-tooltip{opacity:0!important}' });
report.screenshots.push('stage-c-dark-desktop.png');
await page.getByRole('button', { name: 'Switch to light theme' }).click();
await page.waitForTimeout(150);
await page.screenshot({ path: path.join(output, 'stage-c-light-desktop.png'), animations: 'disabled', style: '.nav-tooltip{opacity:0!important}' });
report.screenshots.push('stage-c-light-desktop.png');
await page.setViewportSize({ width: 390, height: 844 });
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
await page.mouse.move(0, 0);
await page.screenshot({ path: path.join(output, 'stage-c-light-mobile.png'), animations: 'disabled', style: '.nav-tooltip{opacity:0!important}' });
report.screenshots.push('stage-c-light-mobile.png');
await page.getByRole('button', { name: 'Switch to dark theme' }).click();
await page.waitForTimeout(150);
await page.screenshot({ path: path.join(output, 'stage-c-dark-mobile.png'), animations: 'disabled', style: '.nav-tooltip{opacity:0!important}' });
report.screenshots.push('stage-c-dark-mobile.png');

await browser.close();
report.summary = { passed: report.checks.filter((item) => item.passed).length, failed: report.checks.filter((item) => !item.passed).length, runtimeErrors: report.errors.length };
await fs.writeFile(path.join(output, 'stage-c-qa-results.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
if (report.summary.failed || report.summary.runtimeErrors) process.exitCode = 1;
