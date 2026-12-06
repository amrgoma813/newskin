import { chromium } from 'playwright';
const label = process.argv[2] || 'x';
const b = await chromium.launch();
for (const [name,w,h] of [['desk',1440,900],['phone',390,844]]) {
  const p = await b.newPage({viewport:{width:w,height:h}, deviceScaleFactor:2});
  await p.goto('http://127.0.0.1:8899/', {waitUntil:'networkidle'});
  await p.waitForTimeout(1500);
  const el = await p.$('.hero');
  const box = await el.boundingBox();
  await el.screenshot({path:`/downloads/newskin/previews/${label}-hero-${name}.png`});
  const m = await p.evaluate(()=>{
    const g=(s)=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); return {x:+r.x.toFixed(1),y:+r.y.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1),fs:getComputedStyle(e).fontSize,lh:getComputedStyle(e).lineHeight,ff:getComputedStyle(e).fontFamily};};
    return {h1:g('.hero h1'), em:g('.hero h1 em'), kicker:g('.hero .kicker'), lede:g('.hero .lede'), inner:g('.hero-copy .inner'), docW:document.documentElement.scrollWidth, vw:window.innerWidth};
  });
  console.log(name, JSON.stringify({heroH:box&&box.height, ...m}));
  await p.close();
}
await b.close();
