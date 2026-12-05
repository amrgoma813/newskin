import { chromium } from 'playwright';
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:390,height:844},locale:'ar-EG',isMobile:true,hasTouch:true});
const p=await ctx.newPage(); let t=0; const rows=[];
p.on('response',async r=>{try{const h=r.headers();let l=parseInt(h['content-length']||'0',10);if(!l){const bd=await r.body().catch(()=>null);l=bd?bd.length:0;}t+=l;rows.push([l,new URL(r.url()).pathname]);}catch(e){}});
await p.goto('http://127.0.0.1:8811/store/category/',{waitUntil:'networkidle'});
await p.waitForTimeout(600);
// scroll to bottom to trigger lazy loads
await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,120));}});
await p.waitForTimeout(800);
console.log('library mobile after full scroll KB',(t/1024).toFixed(0));
console.log('images loaded:',rows.filter(([l,u])=>/\.webp$/.test(u)).length);
await b.close();
