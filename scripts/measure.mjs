import { chromium } from 'playwright';
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1360,height:1000},locale:'ar-EG'});
const p=await ctx.newPage();
for(const path of ['/store/design/NS-KIT-0006/','/store/design/NS-MRB-0003/','/store/design/NS-MUR-0002/','/store/design/NS-MRB-0001/']){
  await p.goto('http://127.0.0.1:8811'+path,{waitUntil:'load'});
  await p.waitForTimeout(600);
  const r=await p.evaluate(()=>{
    const g=document.querySelector('main .grid');
    const kids=[...g.children];
    const inner=kids.map(k=>{const rr=[...k.children];return rr.length?Math.round(rr[rr.length-1].getBoundingClientRect().bottom - rr[0].getBoundingClientRect().top):0;});
    return {imgs:inner[0], text:inner[1]};
  });
  console.log(path, JSON.stringify(r), 'gap', r.imgs-r.text);
  await p.screenshot({path:'/downloads/newskin/previews/m-'+path.split('/')[3]+'.png'});
}
await b.close();
