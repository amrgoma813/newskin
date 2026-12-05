import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [w, name] of [[1440, 'desktop'], [390, 'phone']]) {
  const p = await b.newPage({ viewport: { width: w, height: 1000 }, deviceScaleFactor: 3 });
  await p.goto('http://localhost:8811/home-stage2.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  for (const [sel, tag] of [['.tiles', 'tiles'], ['.steps', 'steps'], ['#faq', 'faq'], ['.close', 'close']]) {
    await p.locator(sel).scrollIntoViewIfNeeded();
    await p.waitForTimeout(250);
    await p.locator(sel).screenshot({ path: `previews/b-${tag}-${name}.png` });
  }
  if (name === 'desktop') {
    await p.locator('.tile').nth(3).screenshot({ path: 'previews/b-tile-floral.png' });
    await p.locator('.tile').nth(2).screenshot({ path: 'previews/b-tile-marble.png' });
  }
  await p.close();
}
await b.close();
