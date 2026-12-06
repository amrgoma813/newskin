import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const pg = await ctx.newPage();
await pg.goto('http://localhost:8899/index.html', { waitUntil: 'networkidle' });
await pg.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } window.scrollTo({ top: 0, behavior: 'instant' }); });
await pg.evaluate(() => { for (let i = 1; i < 20000; i++) clearInterval(i); document.querySelectorAll('[data-rv]').forEach(e => e.classList.add('in')); });
await pg.waitForTimeout(600);
const info = await pg.evaluate(() => {
  const rows = [];
  const abs = el => { const r = el.getBoundingClientRect(); return { top: Math.round(r.top + window.scrollY), bottom: Math.round(r.bottom + window.scrollY) }; };
  document.querySelectorAll('header, section, footer').forEach(el => { const a = abs(el); rows.push({ tag: el.tagName, cls: el.className, ...a }); });
  const trust = document.querySelector('section.trust');
  const items = trust ? [...trust.children].map(c => { const a = abs(c); return { cls: c.className, ...a }; }) : [];
  return { rows, items, h: document.documentElement.scrollHeight };
});
console.log(JSON.stringify(info, null, 1));
await b.close();
