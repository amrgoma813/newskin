import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const pg = await ctx.newPage();
await pg.goto('http://localhost:8899/home-d.html', { waitUntil: 'networkidle' });
await pg.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } window.scrollTo(0, 0); });
await pg.waitForTimeout(900);
const r = await pg.evaluate(() => {
  const q = s => { const e = document.querySelector(s); if (!e) return 'missing'; const cs = getComputedStyle(e); const b = e.getBoundingClientRect(); return { cls: e.className, op: cs.opacity, tr: cs.transform, top: Math.round(b.top + window.scrollY), h: Math.round(b.height) }; };
  return { two: q('.two'), studio: q('.studio'), ba: q('.ba-card'), trust: q('.trust'), latest: q('.latest'), close: q('.close'), docH: document.body.scrollHeight };
});
console.log(JSON.stringify(r, null, 1));
await b.close();
