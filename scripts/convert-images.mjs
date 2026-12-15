import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.goto(process.env.PORTFOLIO_URL || 'http://127.0.0.1:5173/', { waitUntil: 'domcontentloaded' });

for (const asset of ['hero-developer', 'profile']) {
  const image = await page.evaluate(async (name) => {
    const response = await fetch(`/src/assets/${name}.png`);
    if (!response.ok) throw new Error(`Could not read ${name}.png`);
    const bitmap = await createImageBitmap(await response.blob());
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    canvas.getContext('2d').drawImage(bitmap, 0, 0);
    return { data: canvas.toDataURL('image/webp', 0.92).split(',')[1], width: bitmap.width, height: bitmap.height };
  }, asset);
  const outputPath = path.join(root, 'src', 'assets', `${asset}.webp`);
  const data = Buffer.from(image.data, 'base64');
  await fs.writeFile(outputPath, data);
  console.log(`${asset}: ${image.width}x${image.height}, ${data.byteLength.toLocaleString()} bytes -> ${outputPath}`);
}

const responsiveHero = await page.evaluate(async () => {
  const response = await fetch('/src/assets/hero-developer.png');
  if (!response.ok) throw new Error('Could not read responsive hero source');
  const bitmap = await createImageBitmap(await response.blob());
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = Math.round(900 * bitmap.height / bitmap.width);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return { data: canvas.toDataURL('image/webp', 0.92).split(',')[1], width: canvas.width, height: canvas.height };
});
const responsiveBytes = Buffer.from(responsiveHero.data, 'base64');
await fs.writeFile(path.join(root, 'src/assets/hero-developer-900.webp'), responsiveBytes);
console.log(`hero-developer-900: ${responsiveHero.width}x${responsiveHero.height}, ${responsiveBytes.byteLength.toLocaleString()} bytes`);

await browser.close();
