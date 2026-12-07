import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [n,vp,dsf,mob] of [['1440',{width:1440,height:900},1,false],['390',{width:390,height:844},2,true]]){
  const ctx = await b.newContext({viewport:vp,deviceScaleFactor:dsf,isMobile:mob,hasTouch:mob});
  const p = await ctx.newPage();
  await p.goto('http://127.0.0.1:8899/',{waitUntil:'networkidle'});
  await p.evaluate(()=>document.querySelectorAll('[data-rv]').forEach(e=>e.classList.add('in')));
  await p.evaluate(()=>document.querySelector('.close').scrollIntoView({block:'center'}));
  await p.waitForTimeout(1200);
  await p.locator('.close').screenshot({path:`previews/close-${n}.png`});
  const m = await p.evaluate(()=>{const b=document.querySelector('.close .price b'),s=document.querySelector('.close .price span');const r=e=>{const x=e.getBoundingClientRect();return {w:Math.round(x.width),h:Math.round(x.height),fs:getComputedStyle(e).fontSize,color:getComputedStyle(e).color}};return {b:r(b),s:r(s),txt:b.textContent+' / '+s.textContent}});
  console.log(n,JSON.stringify(m));
  await ctx.close();
}
await b.close();
