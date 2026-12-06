import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [name,vp,dsf,mob] of [['desk',{width:1440,height:900},1,false],['phone',{width:390,height:844},2,true]]){
  const ctx = await b.newContext({viewport:vp, deviceScaleFactor:dsf, isMobile:mob, hasTouch:mob});
  const p = await ctx.newPage();
  await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'networkidle'});
  await p.evaluate(()=>document.querySelectorAll('[data-rv]').forEach(e=>e.classList.add('in')));
  await p.waitForTimeout(600);
  // scroll everything so lazy images load
  await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=500){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,80));}});
  await p.waitForTimeout(1500);
  const res = await p.evaluate(()=>performance.getEntriesByType('resource').map(e=>({n:e.name.split('/').pop(),b:e.encodedBodySize||0,t:e.initiatorType})));
  const html = (await p.content()).length;
  const total = res.reduce((a,r)=>a+r.b,0);
  const byType={}; res.forEach(r=>byType[r.t]=(byType[r.t]||0)+r.b);
  const imgs = res.filter(r=>/\.(webp|jpg|png|svg)/.test(r.n)).sort((a,b)=>b.b-a.b).slice(0,6).map(r=>r.n+':'+Math.round(r.b/1024)+'K');
  console.log(name, 'total', Math.round(total/1024)+'KB', JSON.stringify(byType), 'top', imgs.join(' '));
  await ctx.close();
}
await b.close();
