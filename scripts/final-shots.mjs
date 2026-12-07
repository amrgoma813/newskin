import { chromium } from 'playwright';
const b = await chromium.launch();
async function page(vp,dsf,mob,path,sel,file){
  const ctx = await b.newContext({viewport:vp,deviceScaleFactor:dsf,isMobile:mob,hasTouch:mob});
  const p = await ctx.newPage();
  await p.goto('http://127.0.0.1:8899'+path,{waitUntil:'networkidle'});
  await p.evaluate(()=>document.querySelectorAll('[data-rv],[data-reveal]').forEach(e=>e.classList.add('in')));
  await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=500){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,60));}window.scrollTo(0,0);});
  await p.waitForTimeout(1200);
  if(sel) await p.locator(sel).screenshot({path:file});
  else await p.screenshot({path:file,fullPage:true});
  await ctx.close();
}
await page({width:1440,height:900},1,false,'/',null,'previews/final-home-1440.png');
await page({width:390,height:844},2,true,'/',null,'previews/final-home-390.png');
await page({width:1440,height:900},1,false,'/store/','section.pb-2.pt-10','previews/final-price-1440.png');
await page({width:390,height:844},2,true,'/store/','section.pb-2.pt-10','previews/final-price-390.png');
await b.close();
