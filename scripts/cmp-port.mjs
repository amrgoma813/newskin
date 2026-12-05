import { chromium } from 'playwright';
const b = await chromium.launch();
const out = {};
for (const [w, h, dsf, tag] of [[1440, 900, 1, 'desk'], [390, 844, 2, 'phone']]) {
  for (const [name, url] of [['comp', 'http://localhost:8812/comp.html'], ['src', 'http://localhost:8812/index.html']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dsf });
    await p.goto(url, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.evaluate(() => document.querySelectorAll('[data-rv]').forEach(e => e.classList.add('in')));
    await p.addStyleTag({ content: '[data-rv]{transition:none !important;opacity:1 !important;transform:none !important}' });
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(900);
    const dims = await p.evaluate(() => ({ h: document.documentElement.scrollHeight, w: document.documentElement.scrollWidth }));
    out[tag + '-' + name] = dims;
    await p.screenshot({ path: `/tmp/port-${tag}-${name}.png`, fullPage: true });
    await p.close();
  }
}
await b.close();
console.log(JSON.stringify(out));
