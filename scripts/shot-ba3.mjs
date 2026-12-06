import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
const pg = await ctx.newPage();
await pg.goto('http://localhost:8899/index.html', { waitUntil: 'networkidle' });
await pg.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
await pg.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 90)); } window.scrollTo({ top: 0, behavior: 'instant' }); });
await pg.evaluate(() => { for (let i = 1; i < 20000; i++) clearInterval(i); document.querySelectorAll('[data-rv]').forEach(e => e.classList.add('in')); });
await pg.addStyleTag({ content: '*{transition:none!important;animation:none!important}.js [data-rv]{opacity:1!important;transform:none!important}' });
await pg.waitForTimeout(300);
for (const pos of [50, 35, 65]) {
  await pg.evaluate(p => document.querySelector('[data-ba]').style.setProperty('--pos', p + '%'), pos);
  await pg.waitForTimeout(120);
  await pg.locator('[data-ba]').screenshot({ path: `previews/ba-pos${pos}2x.png` });
}
await pg.evaluate(() => document.querySelector('[data-ba]').style.setProperty('--pos', '50%'));
await pg.locator('.ba-card').screenshot({ path: 'previews/ba-card-desk2x.png' });
await ctx.close(); await b.close();
console.log('ok');
