import { chromium } from 'playwright';
const b = await chromium.launch();
const out = {};
for (const [name, vp, dsf] of [['desk', { width: 1440, height: 900 }, 1], ['phone', { width: 390, height: 844 }, 2]]) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: dsf, isMobile: name === 'phone', hasTouch: name === 'phone' });
  const pg = await ctx.newPage();
  await pg.goto('http://localhost:8899/index.html', { waitUntil: 'networkidle' });
  await pg.addStyleTag({ content: '*{transition:none!important;animation:none!important}.js [data-rv]{opacity:1!important;transform:none!important}' });
  await pg.waitForTimeout(300);
  const boxes = await pg.evaluate(() => {
    const hero = document.querySelector('.hero').getBoundingClientRect();
    const sel = { kicker: '.hero .kicker', h1: '.hero h1', em: '.hero h1 em', lede: '.hero .lede', act: '.hero-act' };
    const o = {};
    for (const [k, s] of Object.entries(sel)) {
      const el = document.querySelector(s);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      o[k] = { x: Math.round(r.left - hero.left), y: Math.round(r.top - hero.top), w: Math.round(r.width), h: Math.round(r.height), color: getComputedStyle(el).color };
    }
    o._hero = { w: Math.round(hero.width), h: Math.round(hero.height) };
    return o;
  });
  await pg.evaluate(() => { document.querySelector('.hero-copy').style.visibility = 'hidden'; });
  await pg.waitForTimeout(150);
  await pg.locator('.hero').screenshot({ path: `/tmp/hero-bg-${name}.png` });
  await pg.evaluate(() => { document.querySelector('.hero-copy').style.visibility = ''; });
  await pg.waitForTimeout(150);
  await pg.locator('.hero').screenshot({ path: `previews/hero-${name}.png` });
  out[name] = { boxes, dsf };
  await ctx.close();
}
await b.close();
console.log(JSON.stringify(out));
