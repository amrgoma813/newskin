import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [n,vp,dsf,mob] of [['1440',{width:1440,height:900},1,false],['390',{width:390,height:844},2,true]]){
  const ctx = await b.newContext({viewport:vp,deviceScaleFactor:dsf,isMobile:mob,hasTouch:mob});
  const p = await ctx.newPage();
  await p.goto('http://127.0.0.1:8899/store/',{waitUntil:'networkidle'});
  await p.evaluate(()=>document.querySelectorAll('[data-reveal]').forEach(e=>e.classList.add('in')));
  await p.evaluate(()=>document.querySelector('.pb-2.pt-10').scrollIntoView({block:'center'}));
  await p.waitForTimeout(800);
  await p.locator('section.pb-2.pt-10').screenshot({path:`previews/price-new-${n}.png`});
  await ctx.close();
}
await b.close();
