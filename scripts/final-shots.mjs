import { chromium } from 'playwright';
const b=await chromium.launch();
// desktop mural
const d=await b.newContext({viewport:{width:1360,height:900},locale:'ar-EG'});
const p1=await d.newPage(); let t1=0;
p1.on('response',async r=>{try{const h=r.headers();let l=parseInt(h['content-length']||'0',10);if(!l){const bd=await r.body().catch(()=>null);l=bd?bd.length:0;}t1+=l;}catch(e){}});
await p1.goto('http://127.0.0.1:8811/store/design/NS-MUR-0002/',{waitUntil:'networkidle'});
await p1.waitForTimeout(500);
console.log('mural desktop KB', (t1/1024).toFixed(0));
await p1.screenshot({path:'/downloads/newskin/previews/mural-final.png'});
// mobile range + home + mural
const m=await b.newContext({viewport:{width:390,height:844},locale:'ar-EG',isMobile:true,hasTouch:true});
for(const [n,u] of [['range','/store/design/NS-MRB-0003/'],['mural','/store/design/NS-MUR-0002/'],['home','/']]){
  const p=await m.newPage(); let t=0;
  p.on('response',async r=>{try{const h=r.headers();let l=parseInt(h['content-length']||'0',10);if(!l){const bd=await r.body().catch(()=>null);l=bd?bd.length:0;}t+=l;}catch(e){}});
  await p.goto('http://127.0.0.1:8811'+u,{waitUntil:'networkidle'});
  await p.waitForTimeout(500);
  console.log(n,'mobile KB',(t/1024).toFixed(0));
  if(n==='range') await p.screenshot({path:'/downloads/newskin/previews/range-mobile.png'});
  await p.close();
}
await b.close();
