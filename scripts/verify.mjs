import { chromium } from 'playwright';
import fs from 'fs';
const b = await chromium.launch();
const out = {};
for (const [name,vp,dsf,mob] of [['desk',{width:1440,height:900},1,false],['phone',{width:390,height:844},2,true]]){
  const ctx = await b.newContext({viewport:vp, deviceScaleFactor:dsf, isMobile:mob, hasTouch:mob});
  const p = await ctx.newPage();
  const reqs=[];
  p.on('response', r=>reqs.push({url:r.url(), status:r.status(), type:r.request().resourceType()}));
  await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'networkidle'});
  await p.evaluate(()=>document.querySelectorAll('[data-rv]').forEach(e=>e.classList.add('in')));
  await p.waitForTimeout(700);
  const data = await p.evaluate(()=>{
    const vis=el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'};
    const items=[];
    document.querySelectorAll('a,button,input').forEach(el=>{ if(!vis(el))return; const r=el.getBoundingClientRect();
      items.push({tag:el.tagName.toLowerCase(),href:el.getAttribute('href'),txt:(el.textContent||'').trim().slice(0,28),w:Math.round(r.width),h:Math.round(r.height),cls:(el.className||'').toString().slice(0,20)});});
    const meta={}; document.querySelectorAll('meta').forEach(m=>{const k=m.getAttribute('property')||m.getAttribute('name'); if(k)meta[k]=m.getAttribute('content')});
    return {items, meta, docW:document.documentElement.scrollWidth, vw:window.innerWidth, heroH:Math.round(document.querySelector('.hero').getBoundingClientRect().height),
      tiles:document.querySelectorAll('.tile').length, cards:[...document.querySelectorAll('.dcard')].map(a=>a.getAttribute('href')),
      imgs:[...document.querySelectorAll('img')].map(i=>({src:i.getAttribute('src'),lazy:i.getAttribute('loading'),w:i.getAttribute('width'),nat:i.naturalWidth+'x'+i.naturalHeight}))};
  });
  let navTest=null;
  if (name==='phone'){
    const btn=await p.$('.burger');
    await btn.click(); await p.waitForTimeout(250);
    const open1=await p.evaluate(()=>({hidden:document.getElementById('mnav').hidden, exp:document.querySelector('.burger').getAttribute('aria-expanded'), h:document.getElementById('mnav').getBoundingClientRect().height}));
    await p.screenshot({path:'/downloads/newskin/previews/qa-mnav-open.png'});
    await p.click('#mnav a[href="/store/category/"]'); await p.waitForTimeout(500);
    const after=await p.evaluate(()=>({url:location.pathname, hidden:document.getElementById('mnav')?.hidden}));
    navTest={open1, after};
    await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'networkidle'});
  }
  await p.screenshot({path:`/downloads/newskin/previews/qa-home-${name}.png`, fullPage:true});
  out[name]={data,reqs,navTest};
  await ctx.close();
}
await b.close();
fs.writeFileSync('/tmp/verify.json', JSON.stringify(out,null,1));
console.log('ok');
