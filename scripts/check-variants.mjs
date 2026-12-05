import { chromium } from 'playwright';
const b = await chromium.launch();
const out = {};
for (const tag of ['0-cairo','a-amiri','b-reem','c-messiri']) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await p.goto(`http://localhost:8816/var-${tag}.html`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => document.querySelectorAll('[data-rv]').forEach(e => e.classList.add('in')));
  await p.addStyleTag({ content: '[data-rv]{transition:none !important;opacity:1 !important;transform:none !important}' });
  await p.waitForTimeout(600);
  out[tag] = await p.evaluate(() => {
    const iw = innerWidth, h1 = document.querySelector('.hero h1');
    const rng = document.createRange(); rng.selectNodeContents(h1);
    const lines = [...rng.getClientRects()].filter(r => r.width > 1).map(r => [Math.round(r.left), Math.round(r.right)]);
    const bad = [];
    document.querySelectorAll('.hero *').forEach(el => { const r = el.getBoundingClientRect(); if (r.width && (r.right > iw + .5 || r.left < -.5)) bad.push(el.className || el.tagName); });
    return { lines, offenders: bad, hscroll: document.documentElement.scrollWidth > iw, h1h: Math.round(h1.getBoundingClientRect().height) };
  });
  await p.close();
}
await b.close();
console.log(JSON.stringify(out, null, 1));
