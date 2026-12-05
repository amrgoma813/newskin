import { chromium } from 'playwright';
const b=await chromium.launch();
const p=await b.newPage({viewport:{width:900,height:600},deviceScaleFactor:2});
await p.goto('http://localhost:8820/aref-test.html',{waitUntil:'networkidle'});
await p.evaluate(()=>document.fonts.ready);
await p.waitForTimeout(400);
const w=await p.evaluate(()=>['w','t','o','c'].map(id=>{
  const el=document.getElementById(id); const r=document.createRange(); r.selectNodeContents(el);
  const b=r.getBoundingClientRect(); return [id, Math.round(b.width), Math.round(b.height)];
}));
console.log(JSON.stringify(w));
await p.screenshot({path:'previews/aref-test.png'});
await p.close();await b.close();
