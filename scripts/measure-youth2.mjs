import { chromium } from 'playwright';
import fs from 'fs';
const b = await chromium.launch();
const out = {};
for (const [name, vp, dsf] of [['desk', { width: 1440, height: 900 }, 1], ['phone', { width: 390, height: 844 }, 2]]) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: dsf, isMobile: name === 'phone', hasTouch: name === 'phone' });
  const pg = await ctx.newPage();
  await pg.goto('http://localhost:8899/home-youth.html', { waitUntil: 'networkidle' });
  await pg.waitForTimeout(600);
  const rects = await pg.evaluate(() => {
    const sels = ['.kicker', '.hero h1', '.hero h1 em', '.hero .lede', '.proof b', '.proof span', '.link-arrow'];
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
        for (const bb of range.getClientRects()) r.push({ x: bb.x, y: bb.y, width: bb.width, height: bb.height });
      }
      res[s] = r;
    }
    return res;
  });
  await pg.addStyleTag({ content: '.kicker,.hero h1,.hero h1 em,.hero .lede,.proof,.link-arrow{visibility:hidden!important}' });
  await pg.waitForTimeout(250);
  await pg.screenshot({ path: `previews/youth-${name}-notext.png` });
  out[name] = { dsf, rects };
  await ctx.close();
}
fs.writeFileSync('/tmp/youth-rects.json', JSON.stringify(out));
await b.close();
console.log('ok');
