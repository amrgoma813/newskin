import { chromium } from 'playwright';
const b = await chromium.launch();
const out = {};
const still = async (pg) => {
  await pg.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 90)); } window.scrollTo({ top: 0, behavior: 'instant' }); });
  await pg.evaluate(() => { for (let i = 1; i < 20000; i++) clearInterval(i); document.querySelectorAll('[data-rv]').forEach(e => e.classList.add('in')); });
  await pg.addStyleTag({ content: '*{transition:none!important;animation:none!important}.js [data-rv]{opacity:1!important;transform:none!important}' });
  await pg.waitForTimeout(450);
};
for (const [tag, file] of [['comp', 'home-d.html'], ['built', 'index.html']]) {
  out[tag] = {};
  for (const [name, vp, dsf] of [['desk', { width: 1440, height: 900 }, 1], ['phone', { width: 390, height: 844 }, 2]]) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: dsf, isMobile: name === 'phone', hasTouch: name === 'phone' });
    const pg = await ctx.newPage();
    await pg.goto(`http://localhost:8899/${file}`, { waitUntil: 'networkidle' });
    await pg.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
    await still(pg);
    const info = await pg.evaluate(() => ({ h: document.body.scrollHeight, ov: document.documentElement.scrollWidth - window.innerWidth }));
    out[tag][name] = info;
    await pg.screenshot({ path: `previews/verify-d-${tag}-${name}.png`, fullPage: true });
    await ctx.close();
  }
}
console.log(JSON.stringify(out, null, 1));
await b.close();
