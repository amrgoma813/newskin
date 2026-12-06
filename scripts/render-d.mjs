import { chromium } from 'playwright';
const b = await chromium.launch();
const out = {};
for (const [name, vp, dsf] of [['desk', { width: 1440, height: 900 }, 1], ['phone', { width: 390, height: 844 }, 2]]) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: dsf, isMobile: name === 'phone', hasTouch: name === 'phone' });
  const pg = await ctx.newPage();
  await pg.goto('http://localhost:8899/home-d.html', { waitUntil: 'networkidle' });
  await pg.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
  await pg.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 90)); } window.scrollTo({ top: 0, behavior: 'instant' }); });
  await pg.evaluate(() => { for (let i = 1; i < 20000; i++) clearInterval(i); document.querySelectorAll('[data-rv]').forEach(e => e.classList.add('in')); });
  await pg.addStyleTag({ content: '*{transition:none!important;animation:none!important}.js [data-rv]{opacity:1!important;transform:none!important}' });
  await pg.waitForTimeout(400);
  const info = await pg.evaluate(() => {
    const hs = [...document.querySelectorAll('h1,h2,h3')].map(el => {
      const r = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) { if (!n.textContent.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const bb of rg.getClientRects()) r.push({ y: Math.round(bb.y), w: Math.round(bb.width) }); }
      return { t: el.textContent.trim().slice(0, 22), lines: [...new Set(r.map(x => x.y))].length, maxw: Math.max(0, ...r.map(x => x.w)), fs: getComputedStyle(el).fontSize };
    });
    const bad = [...document.images].filter(i => !i.complete || i.naturalWidth === 0).map(i => i.currentSrc || i.src);
    return { h: document.body.scrollHeight, ov: document.documentElement.scrollWidth - window.innerWidth, hs, bad };
  });
  out[name] = info;
  await pg.screenshot({ path: `previews/d-${name}-top.png` });
  await pg.screenshot({ path: `previews/d-${name}-full.png`, fullPage: true });
  await ctx.close();
}
console.log(JSON.stringify(out, null, 1));
await b.close();
