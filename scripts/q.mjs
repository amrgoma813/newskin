import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const pg = await ctx.newPage();
await pg.goto('http://localhost:8899/home-c.html', { waitUntil: 'networkidle' });
await pg.waitForTimeout(500);
const r = await pg.evaluate(() => {
  const q = s => document.querySelector(s);
  const rect = el => { const b = el.getBoundingClientRect(); return { x: Math.round(b.x), w: Math.round(b.width), h: Math.round(b.height) }; };
  const h1 = q('.hero h1');
  const lines = [];
  const w = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { if (!n.textContent.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const bb of rg.getClientRects()) lines.push({ t: n.textContent.slice(0, 12), w: Math.round(bb.width), y: Math.round(bb.y) }); }
  return { txt: rect(q('.hero-txt')), h1: rect(h1), maxw: getComputedStyle(q('.hero-txt')).maxWidth, fs: getComputedStyle(h1).fontSize, lines, proof: rect(q('.proof')), hero: rect(q('.hero')), grid: getComputedStyle(q('.hero-grid')).display };
});
console.log(JSON.stringify(r, null, 1));
await b.close();
