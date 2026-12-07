import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [n,vp,dsf,mob] of [['1440',{width:1440,height:900},1,false],['390',{width:390,height:844},2,true]]){
  const ctx = await b.newContext({viewport:vp,deviceScaleFactor:dsf,isMobile:mob,hasTouch:mob});
  const p = await ctx.newPage();
  await p.goto('http://127.0.0.1:8899/store/design/NS-MRB-0001/',{waitUntil:'networkidle'});
  await p.waitForTimeout(900);
  const card = p.locator('div.rounded-xl.border-dashed').first();
  await card.scrollIntoViewIfNeeded();
  await p.waitForTimeout(500);
  await card.screenshot({path:`previews/design-price-${n}.png`});
  const m = await p.evaluate(()=>{const el=[...document.querySelectorAll('p')].find(p=>p.textContent.includes('أسعار خاصة'));const r=el.getBoundingClientRect();const cs=getComputedStyle(el);const card=el.closest('div.rounded-xl');const cr=card.getBoundingClientRect();return {w:Math.round(r.width),h:Math.round(r.height),fs:cs.fontSize,dir:cs.direction,cardW:Math.round(cr.width),text:el.textContent}});
  console.log(n,JSON.stringify(m));
  await ctx.close();
}
await b.close();
