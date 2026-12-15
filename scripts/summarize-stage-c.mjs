import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => fs.readFile(path.join(root, 'screenshots', name), 'utf8').then(JSON.parse);
const [beforeDesktop, beforeMobile, afterDesktop, afterMobile, transferBefore, transferAfter] = await Promise.all([
  read('lighthouse-before-desktop.json'),
  read('lighthouse-before-mobile.json'),
  read('lighthouse-after-desktop.json'),
  read('lighthouse-after-mobile.json'),
  read('performance-4173.json'),
  read('performance-4174.json')
]);

const categories = ['performance', 'accessibility', 'best-practices', 'seo'];
const scores = (report) => Object.fromEntries(categories.map((category) => [category, Math.round(report.categories[category].score * 100)]));
const metrics = (report) => ({
  scores: scores(report),
  lcp: report.audits['largest-contentful-paint'].displayValue,
  totalBlockingTime: report.audits['total-blocking-time'].displayValue,
  cumulativeLayoutShift: report.audits['cumulative-layout-shift'].displayValue
});
const compareTransfer = (before, after) => ({
  beforeBytes: before.localTransferBytes,
  afterBytes: after.localTransferBytes,
  reductionPercent: Math.round((1 - after.localTransferBytes / before.localTransferBytes) * 100),
  heroImageBeforeBytes: before.heroImageBytes,
  heroImageAfterBytes: after.heroImageBytes,
  heroImageReductionPercent: Math.round((1 - after.heroImageBytes / before.heroImageBytes) * 100)
});

const summary = {
  lighthouse: {
    desktop: { before: metrics(beforeDesktop), after: metrics(afterDesktop) },
    mobile: { before: metrics(beforeMobile), after: metrics(afterMobile) }
  },
  localTransfer: {
    desktop: compareTransfer(transferBefore.find((item) => item.viewport === 'desktop'), transferAfter.find((item) => item.viewport === 'desktop')),
    mobile: compareTransfer(transferBefore.find((item) => item.viewport === 'mobile'), transferAfter.find((item) => item.viewport === 'mobile'))
  }
};

await fs.writeFile(path.join(root, 'screenshots/stage-c-performance-summary.json'), JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));
