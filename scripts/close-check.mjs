import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [n,vp,dsf,mob] of [['390',{width:390,height:844},2,true],['1440',{width:1440,height:900},1,false]]){
  const ctx = await b.newContext({viewport:vp,deviceScaleFactor:dsf,isMobile:mob,hasTouch:mob});
  const p = await ctx.newPage();
  await p.goto('http://127.0.0.1:8899/',{waitUntil:'networkidle'});
  await p.evaluate(()=>document.querySelectorAll('[data-rv]').forEach(e=>e.classList.add('in')));
  await p.waitForTimeout(600);
  const m = await p.evaluate(()=>{
    const R=e=>{const r=e.getBoundingClientRect();return {x:Math.round(r.x),r:Math.round(r.right),w:Math.round(r.width),h:Math.round(r.height)}};
    const close=document.querySelector('.close'), wrap=close.querySelector('.wrap');
    const cs=getComputedStyle(wrap), cs2=getComputedStyle(document.querySelector('footer .wrap'));
    const call=close.querySelector('.call'), h2=close.querySelector('h2'), pp=close.querySelector('.inner > div > p'), price=close.querySelector('.price'), note=close.querySelector('.price span');
    const overlap=(a,b)=>!(a.r<=b.x||b.r<=a.x||a.h===0||b.h===0)&&!(a.y+a.h<=b.y||b.y+b.h<=a.y);
    const A=R(call), B=R(price);
    return {vw:innerWidth, docW:document.documentElement.scrollWidth, bodyScroll:document.body.scrollWidth,
      wrapPad:[cs.paddingLeft,cs.paddingRight], footerPad:[cs2.paddingLeft,cs2.paddingRight],
      wrapBox:R(wrap), call:A, h2:R(h2), para:R(pp), price:B, note:R(note),
      callInsideWrap: A.r<=R(wrap).r+0.5 && A.x>=R(wrap).x-0.5,
      priceOverlapsCall: overlap(B,A)};
  });
  console.log(n, JSON.stringify(m));
  await ctx.close();
}
await b.close();
