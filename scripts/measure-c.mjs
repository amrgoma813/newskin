import { chromium } from 'playwright';
import fs from 'fs';
const b = await chromium.launch();
const out = {};
const sels = ['.kicker', '.hero h1', '.hero h1 em', '.hero .lede', '.proof b', '.proof span', '.link-arrow', '.btn', '.cta h2', '.cta p', '.sec-head h2', '.sec-head p'];
for (const [name, vp, dsf] of [['desk', { width: 1440, height: 900 }, 1], ['phone', { width: 390, height: 844 }, 2]]) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: dsf, isMobile: name === 'phone', hasTouch: name === 'phone' });
  const pg = await ctx.newPage();
  await pg.goto('http://localhost:8899/home-c.html', { waitUntil: 'networkidle' });
  await pg.waitForTimeout(700);
  const rects = await pg.evaluate((sels) => {
    const res = {};
    for (const s of sels) {
      const el = document.querySelector(s);
      if (!el) continue;
      const r = [];
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walk.nextNode())) {
        if (!n.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        for (const bb of range.getClientRects()) r.push({ x: bb.x, y: bb.y + window.scrollY, width: bb.width, height: bb.height });
      }
      res[s] = r;
    }
    return res;
  }, sels);
  // font sanity crops
  const el1 = await pg.$('.cta h2'); if (el1) await el1.screenshot({ path: `previews/c-${name}-ctah2.png` });
  const el2 = await pg.$('.sec-head h2'); if (el2) await el2.screenshot({ path: `previews/c-${name}-sech2.png` });
  await pg.addStyleTag({ content: '.kicker,.hero h1,.hero h1 em,.hero .lede,.proof,.link-arrow,.btn,.cta h2,.cta p,.sec-head h2,.sec-head p{visibility:hidden!important}' });
  await pg.waitForTimeout(300);
  await pg.screenshot({ path: `previews/c-${name}-notext.png`, fullPage: true });
  out[name] = { dsf, rects };
  await ctx.close();
}
fs.writeFileSync('/tmp/c-rects.json', JSON.stringify(out));
await b.close();
console.log('ok');
