import { chromium } from 'playwright';
const base='http://127.0.0.1:8811';
const pages=[['4a-piece','/store/design/NS-KIT-0006/'],['4a-range','/store/design/NS-MRB-0003/'],['4a-mural','/store/design/NS-MUR-0002/']];
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1360,height:1000},deviceScaleFactor:1,locale:'ar-EG'});
const p=await ctx.newPage();
for(const [name,path] of pages){
  await p.goto(base+path,{waitUntil:'load'});
  await p.waitForTimeout(900);
  const h=await p.evaluate(()=>{
    const g=document.querySelector('main .grid');
    const cols=[...g.children].map(c=>Math.round(c.getBoundingClientRect().height));
    return cols;
  });
  console.log(name,'column heights',JSON.stringify(h));
  await p.screenshot({path:`/downloads/newskin/previews/${name}.png`,clip:{x:0,y:0,width:1360,height:1300}});
}
await b.close();
