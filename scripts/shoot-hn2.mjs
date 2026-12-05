import { chromium } from 'playwright';
const b = await chromium.launch();
const out = {};
const audit = () => {
  const iw = window.innerWidth;
  const doc = document.documentElement;
  const bad = [];
  document.querySelectorAll('.hero *').forEach(el => {
    if (getComputedStyle(el).visibility === 'hidden') return;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return;
    if (r.right > iw + 0.5 || r.left < -0.5) bad.push([el.tagName + '.' + el.className, Math.round(r.left), Math.round(r.right)]);
  });
  const h1 = document.querySelector('.hero h1');
  const rng = document.createRange();
  rng.selectNodeContents(h1);
  const lines = [...rng.getClientRects()].map(r => [Math.round(r.left), Math.round(r.right)]);
  const wrap = document.querySelector('.hero .wrap').getBoundingClientRect();
  return { iw, scrollW: doc.scrollWidth, clientW: doc.clientWidth, hscroll: doc.scrollWidth > doc.clientWidth, offenders: bad, h1lines: lines, wrap: [Math.round(wrap.left), Math.round(wrap.right)] };
};
for (const [w, h, name, dsf] of [[1440, 900, 'desktop', 2], [390, 844, 'phone', 3], [360, 740, 'phone360', 3]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dsf });
  await p.goto('http://localhost:8811/home-stage2.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => document.querySelectorAll('[data-rv]').forEach(e => e.classList.add('in')));
  await p.addStyleTag({ content: '[data-rv]{transition:none !important}' });
  await p.waitForTimeout(700);
  out[name] = await p.evaluate(audit);
  await p.locator('.hero').screenshot({ path: `previews/hn2-${name}.png` });
  if (name !== 'desktop') {
    const hb = await p.locator('.hero h1').boundingBox();
    await p.screenshot({ path: `previews/hn2-${name}-head.png`, clip: { x: Math.max(0, hb.x - 4), y: hb.y - 4, width: Math.min(w, hb.width + 8), height: hb.height + 8 } });
  }
  await p.close();
}
// slider frames
const p = await b.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2 });
await p.goto('http://localhost:8811/home-stage2.html', { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
await p.evaluate(() => document.querySelectorAll('[data-rv]').forEach(e => e.classList.add('in')));
await p.addStyleTag({ content: '[data-rv]{transition:none !important}' });
const ba = p.locator('.ba');
await ba.scrollIntoViewIfNeeded();
await p.waitForTimeout(900);
await ba.screenshot({ path: 'previews/ba2-50.png' });
const box = await ba.boundingBox();
await p.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
await p.mouse.down();
await p.mouse.move(box.x + box.width * 0.24, box.y + box.height * 0.5, { steps: 14 });
await p.mouse.up();
await p.waitForTimeout(250);
await ba.screenshot({ path: 'previews/ba2-drag.png' });
out.slider = await p.evaluate(() => ({ pos: getComputedStyle(document.querySelector('.ba')).getPropertyValue('--pos').trim() }));
await p.close();
await b.close();
console.log(JSON.stringify(out, null, 1));
