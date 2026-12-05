import { chromium } from 'playwright';
const b = await chromium.launch();
const out = {};
for (const [w, h, dsf, tag] of [[1440, 900, 1, 'desk'], [390, 844, 2, 'phone']]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dsf });
  await p.goto('http://localhost:8813/index.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => document.querySelectorAll('[data-rv]').forEach(e => e.classList.add('in')));
  await p.addStyleTag({ content: '[data-rv]{transition:none !important;opacity:1 !important;transform:none !important}' });
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(1000);
  out[tag] = await p.evaluate(() => {
    const px = v => Math.round(parseFloat(v));
    const rows = [];
    document.querySelectorAll('body > header, body > section, body > footer').forEach(el => {
      const cs = getComputedStyle(el);
      const wrap = el.querySelector(':scope > .wrap');
      const wcs = wrap ? getComputedStyle(wrap) : null;
      const r = el.getBoundingClientRect();
      const bgImg = cs.backgroundImage !== 'none';
      rows.push({
        tag: el.tagName.toLowerCase() + '.' + (el.className || '').split(' ').filter(Boolean).join('.'),
        id: el.id || '',
        top: Math.round(r.top + window.scrollY),
        height: Math.round(r.height),
        bg: cs.backgroundColor,
        bgImage: bgImg ? cs.backgroundImage.slice(0, 90) : null,
        padT: px(cs.paddingTop), padB: px(cs.paddingBottom),
        wrapPadT: wcs ? px(wcs.paddingTop) : null,
        wrapPadB: wcs ? px(wcs.paddingBottom) : null,
      });
    });
    const bodyCS = getComputedStyle(document.body);
    return { bodyBg: bodyCS.backgroundColor, bodyFont: bodyCS.fontFamily, rows };
  });
  await p.screenshot({ path: `/tmp/full-${tag}.png`, fullPage: true });
  await p.close();
}
await b.close();
console.log(JSON.stringify(out, null, 1));
