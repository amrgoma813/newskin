import { chromium } from 'playwright';
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1360,height:1150},locale:'ar-EG'});
const p=await ctx.newPage();
const bad=[];
p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url())});
for(const [n,u] of [['price-range','/store/design/NS-MRB-0003/'],['price-mural','/store/design/NS-MUR-0002/'],['price-store','/store/']]){
  await p.goto('http://127.0.0.1:8811'+u,{waitUntil:'load'});
  await p.waitForTimeout(900);
  await p.screenshot({path:`/downloads/newskin/previews/${n}.png`});
  const txt=await p.evaluate(()=>document.body.innerText);
  console.log(n,'has 280:',/280/.test(txt),'has 220:',/220/.test(txt),'order-on-request:',/السعر عند الطلب/.test(txt));
}
console.log('errors:',bad.filter(x=>!x.includes('pagefind')).join(' | ')||'none');
await b.close();
