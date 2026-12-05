import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
await p.goto('http://localhost:8811/home-stage2.html', { waitUntil: 'networkidle' });
await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await p.waitForTimeout(800);
const hidden = await p.evaluate(() => [...document.querySelectorAll('[data-rv]')].filter(e => getComputedStyle(e).opacity === '0').map(e => e.className));
console.log('hidden at page bottom:', hidden.length, JSON.stringify(hidden));
// parallax edges: measure img top vs frame top at two scroll positions
const edges = await p.evaluate(() => {
  const f = document.querySelector('.art'), i = f.querySelector('img');
  const fr = f.getBoundingClientRect(), ir = i.getBoundingClientRect();
  return { frame: Math.round(fr.height), img: Math.round(ir.height), topGap: Math.round(ir.top - fr.top), bottomGap: Math.round(fr.bottom - ir.bottom), py: getComputedStyle(i).getPropertyValue('--py') };
});
await p.evaluate(() => window.scrollTo(0, 0));
await p.waitForTimeout(300);
const edges0 = await p.evaluate(() => {
  const f = document.querySelector('.art'), i = f.querySelector('img');
  const fr = f.getBoundingClientRect(), ir = i.getBoundingClientRect();
  return { topGap: Math.round(ir.top - fr.top), bottomGap: Math.round(fr.bottom - ir.bottom), py: getComputedStyle(i).getPropertyValue('--py') };
});
console.log(JSON.stringify({ atBottom: edges, atTop: edges0 }));
await p.close(); await b.close();
