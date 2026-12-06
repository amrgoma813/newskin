import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [n, vp] of [['desk',{width:1440,height:900}],['phone',{width:390,height:844}]]) {
  const ctx = await b.newContext({viewport:vp, isMobile:n==='phone'}); const pg = await ctx.newPage();
  await pg.goto('http://localhost:8899/home-d.html',{waitUntil:'networkidle'}); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => {
    const g = document.querySelector('.grid6d'); const cs = getComputedStyle(g);
    return { docW: document.documentElement.scrollWidth, gridW: g.getBoundingClientRect().width, cols: cs.gridTemplateColumns,
      cards: [...document.querySelectorAll('.dcard')].map(c => { const b=c.getBoundingClientRect(); return {x:Math.round(b.x), w:Math.round(b.width), h:Math.round(b.height), name:c.querySelector('b').textContent}; }) };
  });
  console.log(n, JSON.stringify(r));
  await ctx.close();
}
await b.close();
