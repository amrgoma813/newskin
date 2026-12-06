import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [name,w,dsf] of [['desk',1440,1],['phone',390,2]]) {
  const p = await b.newPage({viewport:{width:w,height:900}, deviceScaleFactor:dsf});
  await p.goto('http://127.0.0.1:8899/', {waitUntil:'networkidle'});
  await p.evaluate(()=>{document.querySelectorAll('[data-rv]').forEach(e=>e.classList.add('in'));});
  await p.waitForTimeout(1500);
  await p.screenshot({path:`/downloads/newskin/previews/cairo-full-${name}.png`, fullPage:true});
  const info = await p.evaluate(()=>{
    const out={}; document.querySelectorAll('h1,h2,h3').forEach((e,i)=>{const r=e.getBoundingClientRect(); out[i]= {t:e.tagName, fs:getComputedStyle(e).fontSize, lh:getComputedStyle(e).lineHeight, w:+r.width.toFixed(0), h:+r.height.toFixed(0), txt:e.textContent.trim().slice(0,24)};});
    return {heads:out, docH:document.documentElement.scrollHeight, docW:document.documentElement.scrollWidth};
  });
  console.log(name, JSON.stringify(info));
  await p.close();
}
await b.close();
