import { chromium } from 'playwright';
const b = await chromium.launch();
const url = 'http://localhost:8811/home-stage2.html';
for (const [w, name] of [[1440, 'desktop'], [390, 'phone']]) {
  const p = await b.newPage({ viewport: { width: w, height: 1000 }, deviceScaleFactor: 3 });
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => { document.querySelectorAll('[data-rv]').forEach(e => e.classList.add('in')); });
  await p.addStyleTag({ content: '[data-rv]{transition:none !important}' });
  await p.waitForTimeout(400);
  const geo = await p.evaluate(() => [...document.querySelectorAll('.step')].map(s => {
    const n = s.querySelector('.n').getBoundingClientRect(), h = s.querySelector('h3').getBoundingClientRect(), pp = s.querySelector('p').getBoundingClientRect();
    return { n: [Math.round(n.left), Math.round(n.right)], h: [Math.round(h.left), Math.round(h.right)], p: [Math.round(pp.left), Math.round(pp.right)] };
  }));
  console.log(name, JSON.stringify(geo));
  await p.locator('.steps').screenshot({ path: `previews/steps2-${name}.png` });
  if (name === 'desktop') {
    const steps = await p.locator('.step').all();
    let i = 0;
    for (const s of steps) await s.screenshot({ path: `previews/step2-${++i}.png` });
  }
  await p.close();
}
await b.close();
