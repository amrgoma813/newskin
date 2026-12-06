import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [name, vp, dsf] of [['desk', { width: 1440, height: 900 }, 2], ['phone', { width: 390, height: 844 }, 2]]) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: dsf, isMobile: name === 'phone', hasTouch: name === 'phone' });
  const pg = await ctx.newPage();
  await pg.goto('http://localhost:8899/index.html', { waitUntil: 'networkidle' });
  await pg.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
  await pg.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 90)); } window.scrollTo({ top: 0, behavior: 'instant' }); });
  await pg.evaluate(() => { for (let i = 1; i < 20000; i++) clearInterval(i); document.querySelectorAll('[data-rv]').forEach(e => e.classList.add('in')); });
  await pg.addStyleTag({ content: '*{transition:none!important;animation:none!important}.js [data-rv]{opacity:1!important;transform:none!important}.hdr{display:none!important}' });
  await pg.waitForTimeout(400);
  await pg.locator('.ba-card').screenshot({ path: `previews/bacard-${name}.png` });
  await pg.locator('.mats').screenshot({ path: `previews/mats-${name}.png` });
  await pg.locator('.studio').screenshot({ path: `previews/studio-${name}.png` });
  await pg.locator('.tile').first().locator('xpath=..').screenshot({ path: `previews/tilerow-${name}.png` });
  await ctx.close();
}
await b.close(); console.log('ok');
