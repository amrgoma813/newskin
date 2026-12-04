import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const base = 'http://127.0.0.1:8811';
const out = '/downloads/newskin/previews';
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
async function shot(name, path, w, h, full = true) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  const r = await p.goto(base + path, { waitUntil: 'networkidle' });
  await p.waitForTimeout(500);
  const info = await p.evaluate(() => ({ dir: document.documentElement.dir, sw: document.documentElement.scrollWidth, iw: innerWidth, h: document.documentElement.scrollHeight }));
  await p.screenshot({ path: `${out}/${name}.png`, fullPage: full });
  console.log(name, r.status(), JSON.stringify(info));
  await p.close();
}
await shot('home-1280', '/store/', 1280, 900);
await shot('category-1280', '/store/category/', 1280, 900);
await shot('category-390', '/store/category/', 390, 844);
await shot('detail-1280', '/store/design/NS-MRB-0001/', 1280, 900);
await shot('custom-1280', '/store/custom/', 1280, 900);
await shot('gallery-1280', '/store/gallery/', 1280, 900);
await b.close();
