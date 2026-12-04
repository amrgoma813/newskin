import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport:{width:390,height:844} });
const p = await ctx.newPage();
await p.addInitScript(() => {
  window.__shifts = [];
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) {
      if (e.hadRecentInput) continue;
      window.__shifts.push({ v: e.value, srcs: (e.sources||[]).map(s => ({
        tag: s.node ? s.node.nodeName : '?', cls: s.node && s.node.className ? String(s.node.className).slice(0,60) : '',
        prev: s.previousRect, cur: s.currentRect })) });
    }
  }).observe({ type: 'layout-shift', buffered: true });
});
await p.goto('http://127.0.0.1:8811/store/', { waitUntil:'networkidle' });
const h = await p.evaluate(() => document.body.scrollHeight);
for (let y=0; y<h; y+=400) { await p.evaluate((y)=>window.scrollTo(0,y), y); await p.waitForTimeout(60); }
const s = await p.evaluate(() => window.__shifts);
console.log(JSON.stringify(s.slice(0,6), null, 1));
await b.close();
