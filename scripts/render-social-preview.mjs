import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readDataUrl = async (filePath, mime) => `data:${mime};base64,${(await fs.readFile(filePath)).toString('base64')}`;
const [hero, inter, display] = await Promise.all([
  readDataUrl(path.join(root, 'src/assets/hero-developer.webp'), 'image/webp'),
  readDataUrl(path.join(root, 'public/fonts/inter-latin.woff2'), 'font/woff2'),
  readDataUrl(path.join(root, 'public/fonts/space-grotesk-latin.woff2'), 'font/woff2')
]);

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(`<!doctype html><html><head><style>
  @font-face{font-family:Inter;src:url(${inter}) format('woff2');font-weight:100 900}
  @font-face{font-family:Space;src:url(${display}) format('woff2');font-weight:300 700}
  *{box-sizing:border-box}body{margin:0;width:1200px;height:630px;background:#09090b;color:#f5f5f5;font-family:Inter,Arial,sans-serif;overflow:hidden}
  .card{position:relative;width:1200px;height:630px;padding:56px 68px;background:radial-gradient(ellipse at 78% 48%,rgba(52,85,255,.22),transparent 44%),linear-gradient(125deg,#09090b 8%,#0e1119 72%,#101528)}
  .grid{position:absolute;inset:0;opacity:.18;background-image:linear-gradient(rgba(180,195,220,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(180,195,220,.08) 1px,transparent 1px);background-size:48px 48px;mask-image:linear-gradient(90deg,#000,transparent 90%)}
  .brand{position:relative;display:flex;align-items:center;gap:12px;font-weight:700;letter-spacing:.12em;font-size:16px}.mark{width:38px;height:38px;display:grid;place-items:center;border:1px solid rgba(255,255,255,.18);border-radius:50%;font:700 16px Space}.mark span{color:#f09a78}
  .copy{position:relative;z-index:2;margin-top:77px;width:650px}.eyebrow{color:#9da6ba;font:600 13px monospace;letter-spacing:.16em;text-transform:uppercase}.name{margin:17px 0 12px;font:700 88px/.95 Space,Inter,sans-serif;letter-spacing:-.09em}.name span{color:#f09a78}.role{font:600 29px Space,Inter,sans-serif;letter-spacing:-.04em}.role strong{color:#7886ff}.bio{margin-top:18px;color:#b2b8c6;font-size:17px;line-height:1.65;max-width:575px}.tags{display:flex;gap:10px;margin-top:23px}.tag{border:1px solid rgba(255,255,255,.14);border-radius:999px;padding:9px 14px;color:#c6ccda;font-size:12px;letter-spacing:.07em}
  .art{position:absolute;z-index:1;right:13px;top:84px;width:560px;height:470px;object-fit:contain;filter:drop-shadow(0 22px 30px rgba(0,0,0,.22))}.location{position:absolute;bottom:55px;left:68px;color:#8c94a5;font:11px monospace;letter-spacing:.1em;text-transform:uppercase}.rule{position:absolute;left:68px;bottom:94px;width:48px;height:2px;background:#3455ff}
</style></head><body><main class="card"><div class="grid"></div><div class="brand"><span class="mark">C<span>.</span></span><span>CHHORNG</span></div><div class="copy"><div class="eyebrow">Software Developer · Year 4 IT Student</div><h1 class="name">CHHORNG<span>.</span></h1><div class="role">Building for the <strong>web, mobile & backend</strong></div><p class="bio">Chea Cheavchhorng · Norton University<br>Phnom Penh, Cambodia</p><div class="tags"><span class="tag">WEB APPLICATIONS</span><span class="tag">MOBILE</span><span class="tag">BACKEND SYSTEMS</span></div></div><img class="art" src="${hero}" alt=""><div class="rule"></div><div class="location">PHNOM PENH · CAMBODIA</div></main></body></html>`, { waitUntil: 'load' });
await page.screenshot({ path: path.join(root, 'public/og-portfolio.png'), type: 'png' });
await browser.close();
console.log('Rendered 1200x630 social preview to public/og-portfolio.png');
