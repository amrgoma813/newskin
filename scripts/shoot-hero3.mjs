import { chromium } from 'playwright';
const b = await chromium.launch();
const rects = {};
for (const [w, vp, h] of [[1440, 'desktop', 900], [390, 'phone', 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  await p.goto('http://localhost:8811/home-stage2.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => document.querySelectorAll('[data-rv]').forEach(e => e.classList.add('in')));
  await p.addStyleTag({ content: '[data-rv]{transition:none !important}' });
  await p.waitForTimeout(700);
  rects[vp] = await p.evaluate(() => {
    const hb = document.querySelector('.hero').getBoundingClientRect();
    const q = s => { const el = document.querySelector(s); if (!el) return null; const b = el.getBoundingClientRect(); return [Math.round((b.left - hb.left) * 2), Math.round((b.top - hb.top) * 2), Math.round(b.width * 2), Math.round(b.height * 2)]; };
    return { h1: q('.hero h1'), em: q('.hero h1 em'), lede: q('.hero .lede'), kicker: q('.kicker'), pb: q('.proof b'), ps: q('.proof span') };
  });
  await p.locator('.hero').screenshot({ path: `previews/hn-${vp}.png` });
  await p.addStyleTag({ content: '.hero-txt,.proof{visibility:hidden !important}' });
  await p.waitForTimeout(200);
  await p.locator('.hero').screenshot({ path: `/tmp/bg-hn-${vp}.png` });
  await p.close();
}
console.log(JSON.stringify(rects));
await b.close();
