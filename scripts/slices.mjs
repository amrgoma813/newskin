import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [name, vp, dsf] of [['desk', { width: 1440, height: 900 }, 2], ['phone', { width: 390, height: 844 }, 2]]) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: dsf, isMobile: name === 'phone', hasTouch: name === 'phone' });
  const pg = await ctx.newPage();
  await pg.goto('http://localhost:8899/index.html', { waitUntil: 'networkidle' });
  await pg.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
  await pg.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 90)); } window.scrollTo({ top: 0, behavior: 'instant' }); });
  await pg.evaluate(() => { for (let i = 1; i < 20000; i++) clearInterval(i); document.querySelectorAll('[data-rv]').forEach(e => e.classList.add('in')); });
  await pg.addStyleTag({ content: '*{transition:none!important;animation:none!important}.js [data-rv]{opacity:1!important;transform:none!important}' });
  await pg.waitForTimeout(500);
  const info = await pg.evaluate(() => {
    const out = [];
    document.querySelectorAll('body > header, body > section, body > main > section, body > footer, section, footer, header').forEach(el => {
      const r = el.getBoundingClientRect();
      const top = r.top + window.scrollY;
      if (r.height > 40) out.push({ tag: el.tagName, cls: el.className || '', top: Math.round(top), bottom: Math.round(top + r.height) });
    });
    return { sections: out, h: document.documentElement.scrollHeight };
  });
  console.log(name, JSON.stringify(info, null, 1));
  await pg.screenshot({ path: `/downloads/newskin/previews/slice-${name}-full.png`, fullPage: true });
  await ctx.close();
}
await b.close();
