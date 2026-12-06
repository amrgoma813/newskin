import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const pg = await ctx.newPage();
const errs=[]; pg.on('pageerror', e=>errs.push(String(e)));
await pg.goto('http://localhost:8899/home-d.html', { waitUntil: 'networkidle' });
await pg.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 90)); } });
await pg.waitForTimeout(800);
const r = await pg.evaluate(() => {
  const s = document.querySelector('.studio'), ba = document.querySelector('.ba-card');
  const info = el => el ? {cls: el.className, op: getComputedStyle(el).opacity, top: Math.round(el.getBoundingClientRect().top + window.scrollY), h: Math.round(el.getBoundingClientRect().height)} : null;
  return { studio: info(s), ba: info(ba), scrollY: window.scrollY };
});
console.log(JSON.stringify({r, errs}, null, 1));
await b.close();
