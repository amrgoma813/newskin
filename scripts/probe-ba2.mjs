import { chromium } from 'playwright';
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
await pg.goto('http://localhost:8899/index.html', { waitUntil: 'networkidle' });
const r = await pg.evaluate(() => {
  const g = s => { const e = document.querySelector(s); return e ? { w: Math.round(e.getBoundingClientRect().width), h: Math.round(e.getBoundingClientRect().height) } : null; };
  return { card: g('.ba-card'), studio: g('.studio'), ba2: g('.ba2'), img: g('.ba2 img'), p: g('.ba-card p') };
});
console.log(JSON.stringify(r));
await b.close();
