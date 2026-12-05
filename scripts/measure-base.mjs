import { chromium } from 'playwright';
const b = await chromium.launch();
const out = {};
for (const [w, h, dsf, tag] of [[1440, 900, 1, 'desk'], [390, 844, 2, 'phone']]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dsf });
  await p.goto('http://localhost:8814/index.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => document.querySelectorAll('[data-rv]').forEach(e => e.classList.add('in')));
  await p.addStyleTag({ content: '[data-rv]{transition:none !important;opacity:1 !important;transform:none !important}' });
  await p.waitForTimeout(1200);
  out[tag] = await p.evaluate(() => {
    const px = v => Math.round(parseFloat(v));
    const blocks = [];
    document.querySelectorAll('body > header, body > section, body > footer').forEach(el => {
      const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
      blocks.push({ name: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + '.' + (el.className || '').split(' ')[0],
        top: Math.round(r.top + scrollY), bottom: Math.round(r.bottom + scrollY), padT: px(cs.paddingTop), padB: px(cs.paddingBottom), bg: cs.backgroundColor });
    });
    const gaps = [];
    for (let i = 1; i < blocks.length; i++) gaps.push([blocks[i-1].name, blocks[i].name, blocks[i].top - blocks[i-1].bottom, blocks[i-1].padB + blocks[i].padT]);
    const tiles = [...document.querySelectorAll('.tile')].map(t => { const r = t.getBoundingClientRect(); return { cap: (t.querySelector('.cap b') || {}).textContent || '', x: Math.round(r.left), y: Math.round(r.top + scrollY) }; });
    const ba = document.querySelector('.ba img');
    return { height: document.documentElement.scrollHeight, blocks, gaps, tiles, baImg: { complete: ba.complete, nw: ba.naturalWidth, loading: ba.getAttribute('loading') } };
  });
  await p.screenshot({ path: `/tmp/base-${tag}.png`, fullPage: true });
  if (tag === 'phone') await p.locator('.ba').screenshot({ path: 'previews/base-phone-ba.png' });
  await p.close();
}
await b.close();
console.log(JSON.stringify(out, null, 1));
