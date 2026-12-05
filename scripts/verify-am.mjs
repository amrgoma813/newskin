import { chromium } from 'playwright';
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1360,height:1400},locale:'ar-EG'});
const p=await ctx.newPage();
const bad=[];
p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url())});
for(const [n,u] of [['am-mural','/store/design/NS-MUR-0002/'],['am-kid9','/store/design/NS-KID-0009/'],['am-piece','/store/design/NS-KIT-0006/']]){
  await p.goto('http://127.0.0.1:8811'+u,{waitUntil:'load'});
  await p.waitForTimeout(900);
  const hero=await p.evaluate(()=>{const i=document.querySelector('figure img');return i?i.currentSrc.split('/').pop()+' '+i.naturalWidth+'x'+i.naturalHeight:'none'});
  console.log(n,hero);
  await p.screenshot({path:`/downloads/newskin/previews/${n}.png`});
}
console.log('errors:',bad.filter(x=>!x.includes('pagefind')).join(' | ')||'none');
await b.close();
