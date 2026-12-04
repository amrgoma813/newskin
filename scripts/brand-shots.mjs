import { chromium } from 'playwright';
const base='http://127.0.0.1:8811';
const b=await chromium.launch();
for (const [w,h,tag] of [[1280,900,'1280'],[390,844,'390']]) {
  const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:2});
  await p.goto(base+'/store/',{waitUntil:'networkidle'});
  await p.waitForTimeout(600);
  const info=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth}));
  await p.screenshot({path:`/downloads/newskin/previews/brand-hero-${tag}.png`, clip:{x:0,y:0,width:w,height:Math.min(h,900)}});
  const f=p.locator('footer').first(); await f.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
  await f.screenshot({path:`/downloads/newskin/previews/brand-footer-${tag}.png`});
  const img=await p.evaluate(()=>{const i=document.querySelector('picture img'); const r=i.getBoundingClientRect(); return {natural:[i.naturalWidth,i.naturalHeight],shown:[Math.round(r.width),Math.round(r.height)],complete:i.complete};});
  console.log(tag, JSON.stringify(info), JSON.stringify(img));
  await p.close();
}
await b.close();
