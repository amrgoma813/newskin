import { chromium } from 'playwright';
const pages=[['home','/'],['range','/store/design/NS-MRB-0003/'],['mural','/store/design/NS-MUR-0002/']];
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,locale:'ar-EG'});
for(const [name,path] of pages){
  const p=await ctx.newPage();
  const byType={}; const rows=[];
  p.on('response',async r=>{
    try{
      const h=r.headers();
      let len=parseInt(h['content-length']||'0',10);
      if(!len){ const body=await r.body().catch(()=>null); len=body?body.length:0; }
      const ct=(h['content-type']||'').split(';')[0];
      const t=ct.split('/')[0]||'other';
      byType[t]=(byType[t]||0)+len;
      rows.push([len,(new URL(r.url()).pathname)]);
    }catch(e){}
  });
  await p.goto('http://127.0.0.1:8811'+path,{waitUntil:'networkidle'});
  await p.waitForTimeout(600);
  const total=Object.values(byType).reduce((a,c)=>a+c,0);
  rows.sort((a,b)=>b[0]-a[0]);
  console.log(`\n== ${name} ${path} total ${(total/1024).toFixed(0)} KB`);
  console.log('   by type:',Object.entries(byType).map(([k,v])=>`${k} ${(v/1024).toFixed(0)}KB`).join(', '));
  console.log('   heaviest:',rows.slice(0,6).map(([l,u])=>`${(l/1024).toFixed(0)}KB ${u}`).join(' | '));
  await p.close();
}
await b.close();
