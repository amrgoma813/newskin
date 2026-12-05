import { chromium } from 'playwright';
const b = await chromium.launch();
const url = 'http://localhost:8811/home-stage2.html';
// 1. normal motion: frames
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
await p.goto(url, { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(900);
await p.screenshot({ path: 'previews/m-1-hero.png' });
const before = await p.evaluate(() => [...document.querySelectorAll('[data-rv]')].filter(e => getComputedStyle(e).opacity === '0').length);
await p.evaluate(() => window.scrollTo(0, document.querySelector('.steps').offsetTop - 620));
await p.waitForTimeout(90);
await p.screenshot({ path: 'previews/m-2-reveal-90ms.png' });
await p.waitForTimeout(700);
await p.screenshot({ path: 'previews/m-3-reveal-settled.png' });
await p.evaluate(() => window.scrollTo(0, document.querySelector('.close').offsetTop - 300));
await p.waitForTimeout(700);
await p.screenshot({ path: 'previews/m-4-close.png' });
const hiddenAtEnd = await p.evaluate(() => [...document.querySelectorAll('[data-rv]')].filter(e => getComputedStyle(e).opacity === '0').length);
// weights
const w = await p.evaluate(() => {
  const res = performance.getEntriesByType('resource');
  const js = res.filter(r => /\.js($|\?)/.test(r.name)).map(r => ({ url: r.name.split('/').pop(), kb: +(r.transferSize / 1024).toFixed(1) }));
  const inline = [...document.querySelectorAll('script:not([src])')].reduce((n, s) => n + s.textContent.length, 0);
  const styles = [...document.querySelectorAll('style')].reduce((n, s) => n + s.textContent.length, 0);
  return { requests: res.length, jsFiles: js, inlineJsBytes: inline, inlineCssBytes: styles,
    domNodes: document.querySelectorAll('*').length };
});
console.log(JSON.stringify({ before, hiddenAtEnd, ...w }));
await p.close();
// 2. reduced motion: everything visible, no transitions
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const rp = await ctx.newPage();
await rp.goto(url, { waitUntil: 'networkidle' });
await rp.waitForTimeout(300);
const rmHidden = await rp.evaluate(() => [...document.querySelectorAll('[data-rv]')].filter(e => getComputedStyle(e).opacity !== '1').length);
const rmTrans = await rp.evaluate(() => [...document.querySelectorAll('[data-rv]')].map(e => getComputedStyle(e).transitionDuration).filter(d => d !== '0s').length);
const rmPar = await rp.evaluate(() => { window.scrollTo(0, 600); return getComputedStyle(document.querySelector('.par')).transform; });
console.log(JSON.stringify({ reducedMotion: { hidden: rmHidden, withTransition: rmTrans, parTransform: rmPar } }));
await rp.screenshot({ path: 'previews/m-5-reduced.png' });
await ctx.close(); await b.close();
