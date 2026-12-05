import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [w, name, dsf] of [[1440, 'desktop', 3], [390, 'phone', 3]]) {
  const p = await b.newPage({ viewport: { width: w, height: 1000 }, deviceScaleFactor: dsf });
  await p.goto('http://localhost:8811/home-stage2.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  for (const [sel, tag] of [['#faq', 'faq'], ['.close', 'close']]) {
    await p.locator(sel).scrollIntoViewIfNeeded();
    await p.waitForTimeout(250);
    await p.locator(sel).screenshot({ path: `previews/close-${tag}-${name}.png` });
  }
  console.log(name, await p.evaluate(() => document.documentElement.scrollHeight));
  await p.close();
}
await b.close();
