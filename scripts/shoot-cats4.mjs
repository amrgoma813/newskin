import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [w, name, dsf] of [[1440, 'desktop', 3], [390, 'phone', 3]]) {
  const p = await b.newPage({ viewport: { width: w, height: 1000 }, deviceScaleFactor: dsf });
  await p.goto('http://localhost:8811/home-stage2.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.locator('.tiles').scrollIntoViewIfNeeded();
  await p.waitForTimeout(500);
  await p.locator('.tiles').screenshot({ path: `previews/tiles4-${name}.png` });
  if (name === 'desktop') await p.locator('.tile').first().screenshot({ path: 'previews/tile-murals.png' });
  await p.close();
}
await b.close();
