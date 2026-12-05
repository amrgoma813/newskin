import { chromium } from 'playwright';
const b = await chromium.launch();
const out = {};
for (const [w, name, h] of [[1440, 'desktop', 900], [390, 'phone', 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  await p.goto('http://localhost:8811/home-stage2.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const r = await p.evaluate(() => {
    const hb = document.querySelector('.hero').getBoundingClientRect();
    const q = s => { const b = document.querySelector(s).getBoundingClientRect(); return [Math.round((b.left - hb.left) * 2), Math.round((b.top - hb.top) * 2), Math.round(b.width * 2), Math.round(b.height * 2)]; };
    return { h1: q('.hero h1'), lede: q('.hero .lede'), pill: q('.hero .pill'), foot: q('.hero .foot') };
  });
  await p.addStyleTag({ content: '.hero-txt{visibility:hidden !important}' });
  await p.waitForTimeout(300);
  await p.locator('.hero').screenshot({ path: `/tmp/bg-${name}.png` });
  out[name] = r;
  await p.close();
}
console.log(JSON.stringify(out));
await b.close();
