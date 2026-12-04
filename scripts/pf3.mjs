import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage();
await p.goto('http://127.0.0.1:8811/pftest.html', { waitUntil: 'networkidle' });
const shape = await p.evaluate(async () => {
  const m = await import('/pagefind/pagefind.js');
  await m.init();
  const s = await m.search('مطبخ');
  return { isArray: Array.isArray(s), type: typeof s, keys: s ? Object.keys(s) : null, len: s?.length ?? null, sample: JSON.stringify(s).slice(0, 300) };
});
console.log('shape:', JSON.stringify(shape, null, 1));
const out = await p.evaluate(async () => {
  const m = await import('/pagefind/pagefind.js');
  await m.init();
  const results = {};
  const list = (s) => Array.isArray(s) ? s : (s?.results || []);
  for (const q of ['مطبخ','المطابخ','اخضر','أخضر','رخام','NS-KIT-0001','تلاجه','تصميم','خامة','نيو سكين']) {
    const s = await m.search(q);
    const arr = list(s);
    results[q] = arr.length;
    if (arr.length) { const d = await arr[0].data(); results[q + ' →'] = (d.meta?.title || '') + ' | ' + String(d.excerpt || '').replace(/\s+/g, ' ').slice(0, 70); }
  }
  return results;
});
console.log('results:', JSON.stringify(out, null, 1));
await b.close();
