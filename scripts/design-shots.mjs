import { chromium } from 'playwright';
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,locale:'ar-EG'});
const p=await ctx.newPage(); const errs=[];
p.on('pageerror',e=>errs.push(e.message));
for (const [code,out] of [['NS-ARB-0001','design-damask-390.png'],['NS-MRB-0001','design-marble-390.png']]) {
  await p.goto('http://127.0.0.1:8811/store/design/'+code+'/',{waitUntil:'load'});
  await p.evaluate(()=>document.querySelectorAll('[data-reveal]').forEach(e=>e.classList.add('is-in')));
  await p.waitForTimeout(700);
  await p.screenshot({path:'/downloads/newskin/previews/'+out});
}
console.log('errors',JSON.stringify(errs));
await b.close();
