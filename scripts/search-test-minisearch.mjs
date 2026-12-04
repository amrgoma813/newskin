import MiniSearch from 'minisearch';
import { readFileSync } from 'node:fs';

const designs = [
  { id: 'NS-KIT-0001', t: 'مطبخ أخضر زيتوني', use: 'مطابخ', style: 'مودرن' },
  { id: 'NS-KID-0001', t: 'غرفة أطفال - غابة', use: 'غرف أطفال', style: 'طبيعي' },
  { id: 'NS-APP-0001', t: 'تلاجة بشكل خشب', use: 'أجهزة منزلية', style: 'طبيعي' },
  { id: 'NS-NAT-0001', t: 'رخام طبيعي فاتح', use: 'تصميمات طبيعية', style: 'كلاسيك' },
  { id: 'NS-GEO-0001', t: 'هندسي أخضر', use: 'جدران', style: 'مودرن' },
  { id: 'NS-FLR-0002', t: 'زهور بيج', use: 'صالونات', style: 'كلاسيك' },
  { id: 'NS-ARB-0001', t: 'أرابيسك داكن', use: 'جدران', style: 'تراثي' },
];

const norm = (s) => s
  .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
  .replace(/[أإآٱ]/g, 'ا')
  .replace(/ى/g, 'ي')
  .replace(/ؤ/g, 'و')
  .replace(/ئ/g, 'ي')
  .replace(/ة/g, 'ه')
  .toLowerCase();

const variants = (t) => {
  const n = norm(t);
  const noAl = n.replace(/^ال/, '');
  return noAl === n ? [n] : [n, noAl];
};

const ms = new MiniSearch({
  fields: ['t', 'use', 'style', 'id'],
  storeFields: ['t', 'id'],
  searchOptions: { prefix: true, fuzzy: 0.2, boost: { t: 2 } },
  processTerm: (term) => variants(term),
});
ms.addAll(designs);

const queries = ['مطبخ', 'المطابخ', 'اخضر', 'أخضر', 'غرفة اطفال', 'اطفال', 'رخام', 'NS-KIT-0001', 'تلاجه', 'تلاجة', 'تصميم', 'خشب', 'زهور', 'ارابيسك'];
const out = {};
for (const q of queries) {
  const r = ms.search(q);
  out[q] = r.length + (r.length ? ' → ' + r.slice(0, 2).map((x) => x.t).join(' / ') : '');
}
console.log(out);
