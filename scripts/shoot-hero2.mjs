import { chromium } from 'playwright';
const b = await chromium.launch();
const designs = [['damask','/img/hero/hero-damask.webp'],['marble','/img/hero/hero-marble.webp']];
const rects = {};
for (const [d, src] of designs) {
  rects[d] = {};
  for (const [w, vp, h] of [[1440,'desktop',900],[390,'phone',844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await p.goto('http://localhost:8811/home-stage2.html', { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.evaluate(([s, pale]) => { const i = document.querySelector('.hero-bg img'); i.src = s; document.querySelector('.hero').classList.toggle('pale', pale); }, [src, d === 'marble']);
    await p.waitForTimeout(700);
    rects[d][vp] = await p.evaluate(() => {
      const hb = document.querySelector('.hero').getBoundingClientRect();
      const q = s => { const b = document.querySelector(s).getBoundingClientRect(); return [Math.round((b.left-hb.left)*2), Math.round((b.top-hb.top)*2), Math.round(b.width*2), Math.round(b.height*2)]; };
      return { h1: q('.hero h1'), lede: q('.hero .lede'), foot: q('.hero .foot') };
    });
    await p.addStyleTag({ content: '.hero-txt{visibility:hidden !important}' });
    await p.waitForTimeout(200);
    await p.locator('.hero').screenshot({ path: `/tmp/bg-${d}-${vp}.png` });
    await p.evaluate(() => document.querySelectorAll('style').forEach(s => { if (s.textContent.includes('.hero-txt{visibility:hidden')) s.remove(); }));
    await p.waitForTimeout(200);
    await p.locator('.hero').screenshot({ path: `previews/hv-${d}-${vp}.png` });
    await p.close();
  }
}
console.log(JSON.stringify(rects));
await b.close();
