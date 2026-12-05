import { chromium } from 'playwright';

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1360, height: 1000 }, deviceScaleFactor: 2 });
await p.goto('http://localhost:8811/store/try/', { waitUntil: 'networkidle' });
await p.waitForTimeout(800);
await p.locator('img[src*="places/wall-plain"]').first().click({ force: true });
await p.waitForTimeout(2200);
await p.locator('img[src*="designs/emerald-damask"]').first().click({ force: true });
await p.waitForTimeout(1800);
await p.evaluate(() => {
  const set = (id, v) => {
    const el = document.getElementById(id);
    el.value = v;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  };
  set('wall', 150);
  set('repeat', 60);
});
await p.waitForTimeout(1200);
const grid = p.locator('.mt-5.grid').first();
const box = await grid.boundingBox();
console.log('grid box', box && box.width, box && box.height);
await grid.screenshot({ path: 'previews/band-shot-raw.png' });
await b.close();
console.log('band raw ok');
