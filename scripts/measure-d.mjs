import { chromium } from 'playwright';
import fs from 'fs';
const b = await chromium.launch();
const out = {};
const sels = ['.hero .kicker', '.hero h1', '.hero h1 em', '.hero .lede', '.hero-act .btn-gold', '.hero-act .btn-ghost', '.close h2', '.close p', '.head h2', '.eyebrow'];
for (const [name, vp, dsf] of [['desk', { width: 1440, height: 900 }, 1], ['phone', { width: 390, height: 844 }, 2]]) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: dsf, isMobile: name === 'phone', hasTouch: name === 'phone' });
  const pg = await ctx.newPage();
  await pg.goto('http://localhost:8899/home-d.html', { waitUntil: 'networkidle' });
  await pg.waitForTimeout(700);
  const rects = await pg.evaluate((sels) => {
    const res = {};
    for (const s of sels) {
      const el = document.querySelector(s); if (!el) continue;
      const r = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) { if (!n.textContent.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const bb of rg.getClientRects()) r.push({ x: bb.x, y: bb.y + window.scrollY, width: bb.width, height: bb.height }); }
      res[s] = r;
    }
    return res;
  }, sels);
  await pg.addStyleTag({ content: '.hero .kicker,.hero h1,.hero .lede,.hero-act .btn-gold,.hero-act .btn-ghost,.close h2,.close p,.head h2,.eyebrow{visibility:hidden!important}' });
  await pg.waitForTimeout(250);
  await pg.screenshot({ path: `previews/d-${name}-notext.png`, fullPage: true });
  out[name] = { dsf, rects };
  await ctx.close();
}
fs.writeFileSync('/tmp/d-rects.json', JSON.stringify(out));
await b.close(); console.log('ok');
