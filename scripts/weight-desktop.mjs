import { chromium } from 'playwright';
const pages=[['home','/'],['range','/store/design/NS-MRB-0003/'],['mural','/store/design/NS-MUR-0002/']];
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1360,height:900},locale:'ar-EG'});
for(const [name,path] of pages){
  const p=await ctx.newPage(); let total=0; const rows=[];
  p.on('response',async r=>{try{const h=r.headers();let len=parseInt(h['content-length']||'0',10);if(!len){const bd=await r.body().catch(()=>null);len=bd?bd.length:0;}total+=len;rows.push([len,new URL(r.url()).pathname]);}catch(e){}});
  await p.goto('http://127.0.0.1:8811'+path,{waitUntil:'networkidle'});
  await p.waitForTimeout(500);
  rows.sort((a,b)=>b[0]-a[0]);
  console.log(`${name} desktop total ${(total/1024).toFixed(0)} KB | top:`, rows.slice(0,4).map(([l,u])=>`${(l/1024).toFixed(0)}KB ${u}`).join(' | '));
  if(name==='mural') await p.screenshot({path:'/downloads/newskin/previews/mural-after.png'});
  await p.close();
}
await b.close();
