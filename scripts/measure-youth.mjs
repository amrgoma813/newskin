import { chromium } from 'playwright';
import fs from 'fs';
const b = await chromium.launch();
const out = {};
for (const [name, vp, dsf] of [['desk', { width: 1440, height: 900 }, 1], ['phone', { width: 390, height: 844 }, 2]]) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: dsf, isMobile: name === 'phone', hasTouch: name === 'phone' });
  const pg = await ctx.newPage();
  await pg.goto('http://localhost:8899/home-youth.html', { waitUntil: 'networkidle' });
  await pg.waitForTimeout(600);
  const sels = ['.kicker', '.hero h1', '.hero h1 em', '.hero .lede', '.proof', '.btn-gold-lg', '.link-arrow'];
  const boxes = {};
  for (const s of sels) {
    const el = pg.locator(s).first();
    if (await el.count()) boxes[s] = await el.boundingBox();
  }
  await pg.addStyleTag({ content: '.kicker,.hero h1,.hero h1 em,.hero .lede,.proof,.btn-gold-lg,.link-arrow{visibility:hidden!important}' });
  await pg.waitForTimeout(250);
  await pg.screenshot({ path: `previews/youth-${name}-notext.png` });
  out[name] = { dsf, boxes };
  await ctx.close();
}
fs.writeFileSync('/tmp/youth-boxes.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1).slice(0, 1200));
await b.close();
