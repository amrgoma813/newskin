import { chromium } from 'playwright';
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,locale:'ar-EG'});
const p=await ctx.newPage(); const errs=[];
p.on('pageerror',e=>errs.push(e.message));
for (const [url,out,full] of [['/store/category/','lib-390.png',true],['/store/category/','lib-390-top.png',false]]) {
  await p.goto('http://127.0.0.1:8811'+url,{waitUntil:'load'});
  await p.waitForTimeout(700);
  await p.evaluate(()=>document.querySelectorAll('[data-reveal]').forEach(e=>e.classList.add('is-in')));
  await p.waitForTimeout(500);
  await p.screenshot({path:'/downloads/newskin/previews/'+out, fullPage:full});
}
console.log('errors',JSON.stringify(errs));
await b.close();
