import { chromium } from 'playwright';
const b = await chromium.launch();
const out = {};
for (const [tag, file] of [['comp', 'home-c.html'], ['built', 'index.html']]) {
  out[tag] = {};
  for (const [name, vp, dsf] of [['desk', { width: 1440, height: 900 }, 1], ['phone', { width: 390, height: 844 }, 2]]) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: dsf, isMobile: name === 'phone', hasTouch: name === 'phone' });
    const pg = await ctx.newPage();
    await pg.goto(`http://localhost:8899/${file}`, { waitUntil: 'networkidle' });
    await pg.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 550) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 70)); } window.scrollTo(0, 0); });
    await pg.waitForTimeout(1100);
    const info = await pg.evaluate(() => ({ h: document.body.scrollHeight, ov: document.documentElement.scrollWidth - window.innerWidth }));
    out[tag][name] = info;
    await pg.screenshot({ path: `previews/verify-${tag}-${name}.png`, fullPage: true });
    await ctx.close();
  }
}
console.log(JSON.stringify(out, null, 1));
await b.close();
