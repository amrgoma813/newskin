import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage();
await p.goto('http://127.0.0.1:8811/pftest.html', { waitUntil: 'networkidle' });
const res = await p.evaluate(async () => {
  const log = [];
  try {
    const mod = await import('/pagefind/pagefind.js');
    log.push('imported');
    await mod.init();
    log.push('init ok');
    const out = {};
    for (const q of ['مطبخ','المطابخ','اخضر','أخضر','رخام','NS-KIT-0001','تلاجه','تصميم']) {
      const s = await mod.search(q);
      out[q] = s.length;
      if (s.length) { const d = await s[0].data(); out[q + ' →'] = (d.meta?.title || '') + ' | ' + String(d.excerpt||'').replace(/\s+/g,' ').slice(0,60); }
    }
    return { log, out };
  } catch (e) { return { log, error: String(e && e.message || e) }; }
});
console.log(JSON.stringify(res, null, 1));
await b.close();
