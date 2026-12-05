import { chromium } from 'playwright';
const pages = [
  { file: 'var-d-amiri-fit.html', tag: 'cmp-amiri' },
  { file: 'home-youth.html', tag: 'cmp-youth' },
];
const b = await chromium.launch();
for (const p of pages) {
  // desktop
  let ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  let pg = await ctx.newPage();
  await pg.goto(`http://localhost:8899/${p.file}`, { waitUntil: 'networkidle' });
  await pg.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 90)); } window.scrollTo(0, 0); });
  await pg.waitForTimeout(900);
  await pg.screenshot({ path: `previews/${p.tag}-desk-top.png` });
  await pg.screenshot({ path: `previews/${p.tag}-desk-full.png`, fullPage: true });
  const h = await pg.evaluate(() => ({ h: document.body.scrollHeight, ov: document.documentElement.scrollWidth - window.innerWidth }));
  console.log(p.tag, 'desktop height', h.h, 'overflowX', h.ov);
  await ctx.close();
  // phone
  ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  pg = await ctx.newPage();
  await pg.goto(`http://localhost:8899/${p.file}`, { waitUntil: 'networkidle' });
  await pg.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 80)); } window.scrollTo(0, 0); });
  await pg.waitForTimeout(900);
  await pg.screenshot({ path: `previews/${p.tag}-phone-top.png` });
  await pg.screenshot({ path: `previews/${p.tag}-phone-full.png`, fullPage: true });
  const h2 = await pg.evaluate(() => ({ h: document.body.scrollHeight, ov: document.documentElement.scrollWidth - window.innerWidth }));
  console.log(p.tag, 'phone height', h2.h, 'overflowX', h2.ov);
  await ctx.close();
}
await b.close();
