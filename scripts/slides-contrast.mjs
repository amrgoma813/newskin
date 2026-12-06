import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [name,vp,dsf] of [['desk',{width:1440,height:900},1],['phone',{width:390,height:844},2]]){
  const p = await b.newPage({viewport:vp, deviceScaleFactor:dsf, isMobile:name==='phone'});
  await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'networkidle'});
  await p.waitForTimeout(600);
  const boxes = await p.evaluate(()=>{const h=document.querySelector('.hero').getBoundingClientRect();
    const o={}; for(const [k,s] of Object.entries({kicker:'.hero .kicker',h1:'.hero h1',em:'.hero h1 em',lede:'.hero .lede'})){
      const e=document.querySelector(s); const r=e.getBoundingClientRect();
      o[k]={x:Math.round(r.left-h.left),y:Math.round(r.top-h.top),w:Math.round(r.width),h:Math.round(r.height),color:getComputedStyle(e).color};}
    return o;});
  for (let i=0;i<3;i++){
    await p.evaluate((i)=>{document.querySelectorAll('.slide').forEach((s,k)=>s.classList.toggle('on',k===i));
      document.querySelector('.hero-copy').style.visibility='hidden';}, i);
    await p.waitForTimeout(500);
    await p.locator('.hero').screenshot({path:`/tmp/slide-${name}-${i}.png`});
  }
  console.log(name, JSON.stringify(boxes));
  await p.close();
}
await b.close();
