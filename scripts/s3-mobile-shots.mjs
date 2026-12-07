// Element screenshots of the new homepage sections at phone width.
import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const p = await ctx.newPage();
await p.goto('http://127.0.0.1:8899/', { waitUntil: 'networkidle' });
await p.evaluate(() => document.querySelectorAll('[data-rv]').forEach(e => e.classList.add('in')));
await p.waitForTimeout(800);
const sels = [['.steps-sec', 'steps'], ['.ideas', 'ideas'], ['.mats', 'mats'], ['section.close', 'close']];
for (const [sel, name] of sels) {
  const el = p.locator(sel).first();
  await el.scrollIntoViewIfNeeded();
  await p.evaluate(() => { const h = document.querySelector('.hdr'); if (h) h.style.visibility = 'hidden'; });
  await p.waitForTimeout(200);
  await el.screenshot({ path: `previews/s2/m-${name}.png` });
}
await b.close();
console.log('mobile sections shot');
