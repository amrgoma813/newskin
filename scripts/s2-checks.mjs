// S2 functional checks on the local build: search still returns results after
// the stylesheet merge, and the contact links survived.
import { chromium } from 'playwright';
import fs from 'fs';

const b = await chromium.launch();
const out = {};

// 1. search on the category page, in a real browser
for (const [w, mob] of [[1440, false], [390, true]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, isMobile: mob, hasTouch: mob });
  const p = await ctx.newPage();
  await p.goto('http://127.0.0.1:8899/store/category/', { waitUntil: 'networkidle' });
  const input = p.locator('.pagefind-ui__search-input').first();
  await input.waitFor({ timeout: 15000 });
  await input.fill('رخام');
  await p.waitForTimeout(2500);
  const res = await p.evaluate(() => {
    const box = document.querySelector('.pagefind-ui__result-titles') || document.querySelector('.pagefind-ui');
    const txt = (document.querySelector('.pagefind-ui__message') || {}).textContent || '';
    const titles = [...document.querySelectorAll('.pagefind-ui__result-title, .pagefind-ui__result-link')].slice(0, 3).map(e => e.textContent.trim());
    return { message: txt.trim(), titles, hasBox: !!box };
  });
  out['search' + w] = res;
  await p.screenshot({ path: `/downloads/newskin/previews/s2/search-${w}.png`, fullPage: false });
  await ctx.close();
}

// 2. contact links + stylesheets, per page, from the built HTML
const pages = ['index.html', 'store/index.html', 'store/category/index.html', 'store/custom/index.html',
  'store/try/index.html', 'store/design/NS-MRB-0001/index.html'];
for (const f of pages) {
  const html = fs.readFileSync('/downloads/newskin/dist/' + f, 'utf8');
  out[f] = {
    tel: (html.match(/href="tel:/g) || []).length,
    wa: (html.match(/wa\.me\/201021738940/g) || []).length,
    sheets: [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(m => m[1]),
    tajawal: (html.match(/tajawal/gi) || []).length,
    pageHome: (html.match(/page-home/g) || []).length,
  };
}
await b.close();
console.log(JSON.stringify(out, null, 1));
