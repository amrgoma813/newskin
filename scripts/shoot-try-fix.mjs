import { chromium } from 'playwright';

const b = await chromium.launch();

async function shoot(w, h, dsf, out) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dsf });
  await p.goto('http://localhost:8811/store/try/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(800);
  const sample = p.locator('img[src*="places/wall-plain"]').first();
  console.log(out, 'sample', await sample.count());
  await sample.click({ force: true });
  await p.waitForTimeout(2200);
  const d = p.locator('img[src*="designs/emerald-damask"]').first();
  console.log(out, 'design', await d.count());
  await d.click({ force: true });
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
  const cv = p.locator('#cv').first();
  await cv.screenshot({ path: out });
  const box = await cv.boundingBox();
  console.log(out, 'canvas css size', box && box.width, box && box.height);
  await p.close();
}

await shoot(1360, 1400, 2, 'previews/try-fix-canvas-desk.png');
await shoot(390, 900, 3, 'previews/try-fix-canvas-phone.png');
await b.close();
console.log('done');
