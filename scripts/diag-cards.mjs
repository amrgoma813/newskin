import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const failed = [];
p.on('requestfailed', r => failed.push([r.url(), r.failure()?.errorText]));
p.on('response', r => { if (r.status() >= 400) failed.push([r.url(), r.status()]); });
await p.goto('http://127.0.0.1:8811/store/category/murals/', { waitUntil: 'networkidle' });
await p.evaluate(async () => {
  for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); }
  window.scrollTo(0, 0);
});
await p.waitForTimeout(1500);
const imgs = await p.evaluate(() => [...document.images].map(i => ({ src: i.currentSrc.split('/').pop(), nw: i.naturalWidth, complete: i.complete })));
console.log(JSON.stringify({ total: imgs.length, broken: imgs.filter(i => !i.nw), failed: failed.slice(0, 6) }, null, 1));
await p.screenshot({ path: '/downloads/murals-390d.png', fullPage: true });
await b.close();
