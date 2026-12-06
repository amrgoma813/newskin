import { chromium } from 'playwright';
import fs from 'fs';
const b = await chromium.launch(); const out = {};
const sels = ['.hero .kicker', '.hero h1', '.hero h1 em', '.hero .lede', '.hero-act .btn-gold', '.hero-act .btn-ghost', '.close h2', '.close p', '.head h2', '.eyebrow'];
for (const [name, vp] of [['desk', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
  const ctx = await b.newContext({ viewport: vp, isMobile: name === 'phone', hasTouch: name === 'phone' });
  const pg = await ctx.newPage();
  await pg.goto('http://localhost:8899/home-d.html', { waitUntil: 'networkidle' });
  out[name] = await pg.evaluate((sels) => { const r = {}; for (const s of sels) { const el = document.querySelector(s); if (!el) { r[s] = null; continue; } const cs = getComputedStyle(el); r[s] = { color: cs.color, bg: cs.backgroundColor, size: cs.fontSize, weight: cs.fontWeight }; } return r; }, sels);
  await ctx.close();
}
fs.writeFileSync('/tmp/d-colors.json', JSON.stringify(out)); await b.close(); console.log('ok');
