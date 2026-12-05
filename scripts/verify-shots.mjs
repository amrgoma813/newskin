import { chromium } from 'playwright';
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,locale:'ar-EG'});
const p=await ctx.newPage(); const errs=[]; const bad=[];
p.on('pageerror',e=>errs.push(e.message));
p.on('response',r=>{ if(r.status()>=400) bad.push(r.status()+' '+r.url()); });
await p.goto('http://127.0.0.1:8811/store/category/',{waitUntil:'load'});
await p.evaluate(()=>document.querySelectorAll('[data-reveal]').forEach(e=>e.classList.add('is-in')));
// force lazy images: scroll the whole page, then wait for all images to decode
await p.evaluate(async () => {
  for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); }
  window.scrollTo(0, 0);
  await Promise.all([...document.images].map(i => i.complete ? null : new Promise(r => { i.onload = i.onerror = r; })));
});
await p.waitForTimeout(600);
await p.screenshot({path:'/downloads/newskin/previews/lib4-390.png', fullPage:true});
await p.goto('http://127.0.0.1:8811/store/design/NS-MRB-0001/',{waitUntil:'load'});
await p.evaluate(()=>document.querySelectorAll('[data-reveal]').forEach(e=>e.classList.add('is-in')));
await p.evaluate(async () => { await Promise.all([...document.images].map(i => i.complete ? null : new Promise(r => { i.onload = i.onerror = r; }))); });
await p.waitForTimeout(500);
await p.screenshot({path:'/downloads/newskin/previews/design4-390.png', fullPage:true});
console.log('errors',JSON.stringify(errs),'bad',JSON.stringify(bad));
await b.close();
