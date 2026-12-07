// Conversion block, both variants, element screenshots at both widths.
import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [w, dsf, mob] of [[1440, 1, false], [390, 2, true]]) {
  for (const variant of ['forest', 'sand']) {
    const ctx = await b.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 }, deviceScaleFactor: dsf, isMobile: mob, hasTouch: mob });
    const p = await ctx.newPage();
    await p.goto('http://127.0.0.1:8899/', { waitUntil: 'networkidle' });
    await p.evaluate((v) => {
      const el = document.querySelector('section.close');
      if (v === 'sand') el.classList.add('close--sand');
      const h = document.querySelector('.hdr'); if (h) h.style.visibility = 'hidden';
      el.scrollIntoView();
    }, variant);
    await p.waitForTimeout(600);
    await p.locator('section.close').screenshot({ path: `previews/s2/conv-${variant}-${w}.png` });
    await ctx.close();
  }
}
await b.close();
console.log('conv variants shot');
