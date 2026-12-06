import { chromium } from 'playwright';
import fs from 'fs';
const b = await chromium.launch();
const out = {};
for (const [name, vp, dsf, mob] of [['desk',{width:1440,height:900},1,false],['phone',{width:390,height:844},2,true]]) {
  const ctx = await b.newContext({viewport:vp, deviceScaleFactor:dsf, isMobile:mob, hasTouch:mob});
  const p = await ctx.newPage();
  const reqs = [];
  p.on('response', r => { reqs.push({url:r.url(), status:r.status(), type:r.request().resourceType()}); });
  await p.goto('http://127.0.0.1:8899/index.html', {waitUntil:'networkidle'});
  await p.evaluate(()=>{document.querySelectorAll('[data-rv]').forEach(e=>e.classList.add('in'))});
  await p.waitForTimeout(800);
  const data = await p.evaluate(() => {
    const vis = el => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width>0 && r.height>0 && s.visibility!=='hidden' && s.display!=='none'; };
    const items = [];
    document.querySelectorAll('a,button,input,[onclick],[data-prev],[data-next],[role="button"]').forEach(el=>{
      if (!vis(el)) return;
      const r = el.getBoundingClientRect();
      items.push({
        tag: el.tagName.toLowerCase(),
        cls: el.className && el.className.toString().slice(0,40),
        txt: (el.textContent||'').trim().replace(/\s+/g,' ').slice(0,42),
        href: el.getAttribute('href'),
        type: el.getAttribute('type'),
        ph: el.getAttribute('placeholder'),
        w: Math.round(r.width), h: Math.round(r.height),
        y: Math.round(r.top + window.scrollY),
        cursor: getComputedStyle(el).cursor
      });
    });
    const imgs = [];
    document.querySelectorAll('img').forEach(im=>{
      const r = im.getBoundingClientRect();
      imgs.push({src: im.getAttribute('src'), loading: im.getAttribute('loading'), w: im.getAttribute('width'), h: im.getAttribute('height'),
        nat: im.naturalWidth+'x'+im.naturalHeight, shown: Math.round(r.width)+'x'+Math.round(r.height), alt: (im.getAttribute('alt')||'').slice(0,60), y: Math.round(r.top+window.scrollY)});
    });
    const meta = {};
    document.querySelectorAll('meta,link[rel],title').forEach(e=>{
      if (e.tagName==='TITLE') meta.title = e.textContent;
      else if (e.tagName==='LINK') meta['link:'+e.getAttribute('rel')] = e.getAttribute('href');
      else { const k = e.getAttribute('property')||e.getAttribute('name'); if (k) meta[k]=e.getAttribute('content'); }
    });
    const heroR = document.querySelector('.hero').getBoundingClientRect();
    return {
      items, imgs, meta,
      docW: document.documentElement.scrollWidth, vw: window.innerWidth,
      docH: document.documentElement.scrollHeight,
      heroH: Math.round(heroR.height),
      bodyFont: getComputedStyle(document.body).fontFamily,
      fontsUsed: Array.from(document.fonts).map(f=>f.family+' '+f.weight+' '+f.status)
    };
  });
  out[name] = {data, reqs};
  await ctx.close();
}
await b.close();
fs.writeFileSync('/tmp/audit.json', JSON.stringify(out,null,1));
console.log('ok');
