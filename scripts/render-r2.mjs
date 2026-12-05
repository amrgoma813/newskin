import { chromium } from 'playwright';
const b = await chromium.launch();
const tags = ['d-amiri-fit','e-aref-fit'];
const out = {};
for (const tag of tags) {
  const url = `http://localhost:8819/var-${tag}.html`;
  let p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => document.querySelectorAll('[data-rv]').forEach(e => e.classList.add('in')));
  await p.addStyleTag({ content: '[data-rv]{transition:none !important;opacity:1 !important;transform:none !important}' });
  await p.waitForTimeout(600);
  out[tag] = await p.evaluate(() => {
    const h1 = document.querySelector('.hero h1'); const cs = getComputedStyle(h1);
    const txt = document.querySelector('.hero-txt');
    const rng = document.createRange(); rng.selectNodeContents(h1);
    const lines = [...rng.getClientRects()].filter(r => r.width > 1).length;
    return { family: cs.fontFamily.split(',')[0], weight: cs.fontWeight, size: cs.fontSize, lines,
             h1w: Math.round(h1.getBoundingClientRect().width), colW: Math.round(txt.getBoundingClientRect().width),
             heroH: Math.round(document.querySelector('.hero').getBoundingClientRect().height) };
  });
  await p.screenshot({ path: `previews/var-${tag}-desk.png` });
  await p.close();
  p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => document.querySelectorAll('[data-rv]').forEach(e => e.classList.add('in')));
  await p.addStyleTag({ content: '[data-rv]{transition:none !important;opacity:1 !important;transform:none !important}' });
  await p.waitForTimeout(600);
  out[tag].phone = await p.evaluate(() => {
    const iw = innerWidth, h1 = document.querySelector('.hero h1');
    const rng = document.createRange(); rng.selectNodeContents(h1);
    const lines = [...rng.getClientRects()].filter(r => r.width > 1).map(r => [Math.round(r.left), Math.round(r.right)]);
    const bad = [];
    document.querySelectorAll('.hero *').forEach(el => { const r = el.getBoundingClientRect(); if (r.width && (r.right > iw + .5 || r.left < -.5)) bad.push((el.className||el.tagName)+''); });
    return { lines, offenders: bad, hscroll: document.documentElement.scrollWidth > iw };
  });
  await p.screenshot({ path: `previews/var-${tag}-phone.png` });
  await p.close();
  p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => document.querySelectorAll('[data-rv]').forEach(e => e.classList.add('in')));
  await p.addStyleTag({ content: '[data-rv]{transition:none !important;opacity:1 !important;transform:none !important}' });
  await p.waitForTimeout(500);
  await p.locator('.hero h1').screenshot({ path: `previews/var-${tag}-head.png` });
  await p.close();
}
await b.close();
console.log(JSON.stringify(out, null, 1));
