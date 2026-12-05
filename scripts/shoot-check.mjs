import { chromium } from 'playwright';
const base='http://127.0.0.1:8811';
const pages=[['old-NS-MRB-0001','/store/design/NS-MRB-0001/'],['range-NS-MRB-0003','/store/design/NS-MRB-0003/'],['piece-NS-KIT-0006','/store/design/NS-KIT-0006/'],['store','/store/']];
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1360,height:1000},deviceScaleFactor:1,locale:'ar-EG'});
const p=await ctx.newPage();
const bad=[];
p.on('pageerror',e=>bad.push('js:'+e.message));
p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url());});
for(const [name,path] of pages){
  await p.goto(base+path,{waitUntil:'load'});
  await p.waitForTimeout(800);
  const txt=await p.evaluate(()=>document.body.innerText);
  console.log(name, 'prices:', /جنيه|استرشادي/.test(txt)?'FOUND':'none', 'hero:', await p.evaluate(()=>{const i=document.querySelector('figure img');return i?i.currentSrc.split('/').pop():'none'}));
  await p.screenshot({path:`/downloads/newskin/previews/${name}.png`,fullPage:true});
}
console.log('errors:',bad.join(' | ')||'none');
await b.close();
