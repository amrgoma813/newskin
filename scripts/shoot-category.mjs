import { chromium } from 'playwright';

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1360, height: 1000 }, deviceScaleFactor: 1, locale: 'ar-EG' });
const p = await ctx.newPage();
await p.goto('http://127.0.0.1:8811/store/category/', { waitUntil: 'load' });
await p.waitForTimeout(600);
await p.screenshot({ path: '/downloads/newskin/previews/category.png' });
const rows = await p.evaluate(() => {
  const ul = document.querySelector('ul.mt-6');
  return [...ul.querySelectorAll('li')].map((li) => Math.round(li.getBoundingClientRect().top));
});
console.log('card tops', JSON.stringify(rows));
await p.setViewportSize({ width: 390, height: 844 });
await p.waitForTimeout(400);
await p.screenshot({ path: '/downloads/newskin/previews/category-390.png' });
await b.close();
