import { chromium } from 'playwright';
const b = await chromium.launch();
async function probe(vp,dsf,mob,fn){
  const ctx = await b.newContext({viewport:vp,deviceScaleFactor:dsf,isMobile:mob,hasTouch:mob});
  const p = await ctx.newPage();
  await p.goto('http://127.0.0.1:8899/',{waitUntil:'networkidle'});
  await p.evaluate(()=>document.querySelectorAll('[data-rv]').forEach(e=>e.classList.add('in')));
  await p.waitForTimeout(700);
  const r = await p.evaluate(fn);
  await ctx.close();
  return r;
}
const closeProbe = () => {
  const el=document.querySelector('.close .price b');
  const cs=getComputedStyle(el);
  const t=el.textContent;
  const mk=(s,e)=>{const r=document.createRange();r.setStart(el.firstChild,s);r.setEnd(el.firstChild,e);const b=r.getBoundingClientRect();return {l:Math.round(b.left),r:Math.round(b.right),w:Math.round(b.width)}};
  const iMen=t.indexOf('من'), iNum=t.indexOf('250');
  return {dir:cs.direction, text:t, chars:[iMen,iNum], men:mk(iMen,iMen+2), num:mk(iNum,iNum+3),
    menRightOfNum: mk(iMen,iMen+2).left > mk(iNum,iNum+3).left,
    html:el.outerHTML};
};
const cardProbe = () => {
  const rows=[...document.querySelectorAll('.grid li, ul.grid li')];
  const row=rows.find(li=>li.textContent.includes('250'));
  const span=[...row.querySelectorAll('span')].find(s=>s.textContent.includes('250') && s.children.length);
  const cs=getComputedStyle(span);
  const t=span.textContent;
  const node=[...span.childNodes].find(n=>n.nodeType===3 && n.textContent.includes('250'));
  const base=t.indexOf(node.textContent);
  const mk=(s,e)=>{const r=document.createRange();r.setStart(node,s);r.setEnd(node,e);const b=r.getBoundingClientRect();return {l:Math.round(b.left),r:Math.round(b.right),w:Math.round(b.width)}};
  const iMen=node.textContent.indexOf('من'), iNum=node.textContent.indexOf('250');
  return {dir:cs.direction, text:t, nodeText:node.textContent, men:mk(iMen,iMen+2), num:mk(iNum,iNum+3),
    menRightOfNum: mk(iMen,iMen+2).left > mk(iNum,iNum+3).left, html:span.outerHTML};
};
console.log('CLOSE390', JSON.stringify(await probe({width:390,height:844},2,true,closeProbe)));
const b2=await chromium.launch();
const ctx2=await b2.newContext({viewport:{width:1440,height:900},deviceScaleFactor:2});
const p2=await ctx2.newPage();
await p2.goto('http://127.0.0.1:8899/store/',{waitUntil:'networkidle'});
await p2.waitForTimeout(700);
console.log('CARD1440', JSON.stringify(await p2.evaluate(cardProbe)));
const el=await p2.locator('li', {hasText:'250'}).first();
await el.screenshot({path:'previews/dir-card-1440-2x.png'});
await ctx2.close(); await b.close();
