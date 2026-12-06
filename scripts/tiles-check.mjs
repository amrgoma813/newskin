import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({viewport:{width:390,height:844}, deviceScaleFactor:2, isMobile:true, hasTouch:true});
await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'networkidle'});
const H = await p.evaluate(()=>document.documentElement.scrollHeight);
for (let y=0; y<H; y+=500){ await p.evaluate(y=>window.scrollTo(0,y), y); await p.waitForTimeout(120); }
await p.waitForTimeout(1500);
const info = await p.evaluate(()=>{
  const tiles=[...document.querySelectorAll('.tile')].map(t=>{const img=t.querySelector('img'); const r=t.getBoundingClientRect(); return {src:img.getAttribute('src'), nat:img.naturalWidth+'x'+img.naturalHeight, complete:img.complete, w:Math.round(r.width), h:Math.round(r.height), op:getComputedStyle(t).opacity};});
  return {tiles, placesH:Math.round(document.querySelector('.places').getBoundingClientRect().height), docH:document.documentElement.scrollHeight};
});
console.log(JSON.stringify(info,null,1));
await p.locator('.places').screenshot({path:'/downloads/newskin/previews/qa-places-phone.png'});
await b.close();
