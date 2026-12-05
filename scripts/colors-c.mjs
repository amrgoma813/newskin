import { chromium } from 'playwright';
import fs from 'fs';
const b = await chromium.launch();
const sels = ['.kicker', '.hero h1', '.hero h1 em', '.hero .lede', '.proof b', '.proof span', '.link-arrow', '.btn', '.cta h2', '.cta p'];
const out = {};
for (const [name, vp] of [['desk', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
  const ctx = await b.newContext({ viewport: vp, isMobile: name === 'phone', hasTouch: name === 'phone' });
  const pg = await ctx.newPage();
  await pg.goto('http://localhost:8899/home-c.html', { waitUntil: 'networkidle' });
  await pg.waitForTimeout(400);
  out[name] = await pg.evaluate((sels) => {
    const r = {};
    for (const s of sels) {
      const el = document.querySelector(s);
      if (!el) { r[s] = null; continue; }
      const cs = getComputedStyle(el);
      r[s] = { color: cs.color, bg: cs.backgroundColor, font: cs.fontFamily, size: cs.fontSize };
    }
    return r;
  }, sels);
  await ctx.close();
}
fs.writeFileSync('/tmp/c-colors.json', JSON.stringify(out, null, 1));
await b.close();
console.log(JSON.stringify(out, null, 1));
