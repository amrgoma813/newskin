import { chromium } from 'playwright';
const b = await chromium.launch();
const pages = [{ file: 'home-c.html', tag: 'c' }, { file: 'home-youth.html', tag: 'y' }];
const res = {};
for (const p of pages) {
  res[p.tag] = {};
  for (const [name, vp, dsf] of [['desk', { width: 1440, height: 900 }, 1], ['phone', { width: 390, height: 844 }, 2]]) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: dsf, isMobile: name === 'phone', hasTouch: name === 'phone' });
    const pg = await ctx.newPage();
    await pg.goto(`http://localhost:8899/${p.file}`, { waitUntil: 'networkidle' });
    await pg.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 550) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 80)); } window.scrollTo(0, 0); });
    await pg.waitForTimeout(900);
    const info = await pg.evaluate(() => {
      const h2 = [...document.querySelectorAll('h2')].map(el => {
        const r = [];
        const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        let n;
        while ((n = w.nextNode())) {
          if (!n.textContent.trim()) continue;
          const rg = document.createRange(); rg.selectNodeContents(n);
          for (const bb of rg.getClientRects()) r.push({ y: Math.round(bb.y), w: Math.round(bb.width) });
        }
        const lines = [...new Set(r.map(x => x.y))].length;
        return { text: el.textContent.trim().slice(0, 26), lines, maxw: Math.max(...r.map(x => x.w)), fs: getComputedStyle(el).fontSize };
      });
      return { h2, height: document.body.scrollHeight, ov: document.documentElement.scrollWidth - window.innerWidth };
    });
    res[p.tag][name] = info;
    await pg.screenshot({ path: `previews/${p.tag}-${name}-top.png` });
    await pg.screenshot({ path: `previews/${p.tag}-${name}-full.png`, fullPage: true });
    await ctx.close();
  }
}
console.log(JSON.stringify(res, null, 1));
await b.close();
