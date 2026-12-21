import fs from 'node:fs/promises';
import { chromium } from 'playwright';

const assets = new URL('../src/assets/', import.meta.url);
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  for (const [name, widths] of [['hero-developer', [560, 900, 1448]], ['profile', [480, 1024]]]) {
    const source = await fs.readFile(new URL(name + '.png', assets));
    const imageUrl = 'data:image/png;base64,' + source.toString('base64');
    for (const width of widths) {
      const { data, fullSize } = await page.evaluate(async ({ imageUrl, width }) => {
        const image = new Image();
        image.src = imageUrl;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = Math.round(width * image.height / image.width);
        const context = canvas.getContext('2d');
        context.imageSmoothingQuality = 'high';
        context.drawImage(image, 0, 0, width, canvas.height);
        const fullSize = width === image.width;
        const encoded = canvas.toDataURL('image/webp', fullSize ? 0.92 : 0.8);
        return { data: encoded.split(',')[1], fullSize };
      }, { imageUrl, width });
      const filename = (fullSize ? name : name + '-' + width) + '.webp';
      await fs.writeFile(new URL(filename, assets), Buffer.from(data, 'base64'));
    }
  }
} finally {
  await browser.close();
}
