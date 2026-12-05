import { chromium } from 'playwright';

const base = 'http://127.0.0.1:8811';
const pages = [
  ['mural-NS-MUR-0001', '/store/design/NS-MUR-0001/', 1360, 1000],
  ['mural-NS-KID-0010', '/store/design/NS-KID-0010/', 1360, 1000],
  ['piece-NS-KIT-0006', '/store/design/NS-KIT-0006/', 1360, 1000],
  ['range-NS-MRB-0003', '/store/design/NS-MRB-0003/', 1360, 1000],
  ['range-NS-TRZ-0002', '/store/design/NS-TRZ-0002/', 1360, 1000],
  ['category', '/store/category/', 1360, 1400],
];

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1360, height: 1000 }, deviceScaleFactor: 1, locale: 'ar-EG' });
const p = await ctx.newPage();
const bad = [];
p.on('pageerror', (e) => bad.push('js:' + e.message));
p.on('response', (r) => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });

for (const [name, path, w, h] of pages) {
  await p.setViewportSize({ width: w, height: h });
  await p.goto(base + path, { waitUntil: 'load' });
  await p.waitForTimeout(700);
  const info = await p.evaluate(() => {
    const imgs = [...document.querySelectorAll('img')];
    const broken = imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src);
    const thumbs = [...document.querySelectorAll('figure img, .grid img')].slice(0, 6).map((i) => ({
      src: (i.currentSrc || i.src).split('/').pop(),
      w: i.naturalWidth,
      h: i.naturalHeight,
    }));
    return { thumbs, broken };
  });
  await p.screenshot({ path: `/downloads/newskin/previews/${name}.png`, fullPage: false });
  console.log(name, JSON.stringify(info));
}
console.log('problems', JSON.stringify(bad));
await b.close();
