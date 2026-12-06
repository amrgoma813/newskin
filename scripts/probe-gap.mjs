import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [name, vp, dsf] of [['desk',{width:1440,height:900},1],['phone',{width:390,height:844},2]]) {
  const ctx = await b.newContext({viewport:vp, deviceScaleFactor:dsf, isMobile:name==='phone'});
  const pg = await ctx.newPage();
  await pg.goto('http://localhost:8899/home-d.html',{waitUntil:'networkidle'});
  await pg.evaluate(async () => { for (let y=0;y<document.body.scrollHeight;y+=400){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,90));} window.scrollTo(0,0); });
  await pg.waitForTimeout(700);
  const r = await pg.evaluate(() => {
    const q = s => { const e=document.querySelector(s); if(!e) return null; const b=e.getBoundingClientRect(); return {top:Math.round(b.top+scrollY), bot:Math.round(b.bottom+scrollY), h:Math.round(b.height)}; };
    const secs = [...document.querySelectorAll('section')].map(s => ({cls:s.className, ...(()=>{const b=s.getBoundingClientRect();return {top:Math.round(b.top+scrollY),bot:Math.round(b.bottom+scrollY)}})()}));
    const notin = [...document.querySelectorAll('[data-rv]')].filter(e=>!e.classList.contains('in')).map(e=>e.className||e.tagName);
    const latestHead = q('.latest .head');
    return {secs, notin, latestHead, trust:q('.trust'), latest:q('.latest'),
      headStyle: (()=>{const e=document.querySelector('.latest .head'); const c=getComputedStyle(e); return {opacity:c.opacity, transform:c.transform};})()};
  });
  console.log(name, JSON.stringify(r,null,1));
  await ctx.close();
}
await b.close();
