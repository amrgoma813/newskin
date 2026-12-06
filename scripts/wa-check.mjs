import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
const p = await ctx.newPage();
await p.goto('http://127.0.0.1:8899/',{waitUntil:'networkidle'});
await p.waitForTimeout(600);
const st = async () => await p.evaluate(()=>{
  const el=document.getElementById('waBar'); const r=el.getBoundingClientRect(); const cs=getComputedStyle(el);
  const foot=document.querySelector('footer').getBoundingClientRect();
  return {in:el.classList.contains('is-in'),vis:cs.visibility,disp:cs.display,h:Math.round(r.height),top:Math.round(r.top),bottom:Math.round(r.bottom),footTop:Math.round(foot.top),vw:innerWidth,vh:innerHeight,href:el.href.slice(0,44)};
});
const top = await st();
await p.evaluate(()=>document.querySelector('.places').scrollIntoView({block:'start'}));
await p.waitForTimeout(900);
const mid = await st();
await p.screenshot({path:'previews/qa2-wa-mid.png'});
// menu open while mid
await p.click('.burger'); await p.waitForTimeout(500);
const menu = await st();
await p.screenshot({path:'previews/qa2-wa-menu.png'});
await p.click('.burger'); await p.waitForTimeout(400);
// footer
await p.evaluate(()=>document.querySelector('footer').scrollIntoView({block:'end'}));
await p.waitForTimeout(1000);
const foot = await st();
await p.screenshot({path:'previews/qa2-wa-footer.png'});
console.log(JSON.stringify({top,mid,menu,foot},null,0));
await ctx.close();
const d = await b.newContext({viewport:{width:1440,height:900}});
const q = await d.newPage();
await q.goto('http://127.0.0.1:8899/',{waitUntil:'networkidle'});
const desk = await q.evaluate(()=>{const el=document.getElementById('waBar');const cs=getComputedStyle(el);return {disp:cs.display,h:Math.round(el.getBoundingClientRect().height)}});
console.log('desktop',JSON.stringify(desk));
await b.close();
