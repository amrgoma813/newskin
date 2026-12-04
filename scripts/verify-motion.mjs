import { chromium } from 'playwright';
const b = await chromium.launch();
const out = {};
for (const [name, w, reduce] of [['v-1280',1280,false],['v-390',390,false],['v-reduce',390,true]]) {
  const ctx = await b.newContext({ viewport:{width:w,height:900}, reducedMotion: reduce?'reduce':'no-preference' });
  const p = await ctx.newPage();
  await p.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  await p.goto('http://127.0.0.1:8811/store/', { waitUntil:'networkidle' });
  const h = await p.evaluate(() => document.body.scrollHeight);
  for (let y=0; y<h; y+=400) { await p.evaluate((y)=>window.scrollTo(0,y), y); await p.waitForTimeout(60); }
  await p.waitForTimeout(300);
  out[name] = await p.evaluate(() => ({
    cls: +window.__cls.toFixed(4),
    hidden: [...document.querySelectorAll('[data-reveal]')].filter(e=>!e.classList.contains('is-in')).length,
    overflowX: document.documentElement.scrollWidth - window.innerWidth,
    headPos: getComputedStyle(document.querySelector('header.site-head')).position,
    headBg: getComputedStyle(document.querySelector('header.site-head')).backgroundColor,
  }));
  await p.evaluate(()=>window.scrollTo(0,0)); await p.waitForTimeout(400);
  await p.screenshot({ path:`previews/${name}.png`, fullPage:true });
  await ctx.close();
}
await b.close();
console.log(JSON.stringify(out,null,1));
