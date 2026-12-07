import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const ORIGIN = process.env.ORIGIN || 'http://127.0.0.1:8899';
const BASE = '/newskin';
const PAGES = [
  ['home', '/'],
  ['store', '/store/'],
  ['category', '/store/category/kitchens/'],
  ['design', '/store/design/NS-MRB-0001/'],
  ['custom', '/store/custom/'],
];
const VIEWPORTS = [
  ['390', { width: 390, height: 844 }, true],
  ['1440', { width: 1440, height: 900 }, false],
];
mkdirSync('previews/pages', { recursive: true });

const browser = await chromium.launch();
const report = [];
let total404 = 0, totalFailed = 0;

for (const [vpName, vp, mobile] of VIEWPORTS) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile, locale: 'ar-EG' });
  for (const [name, path] of PAGES) {
    const page = await ctx.newPage();
    const bad = [];
    const failed = [];
    page.on('response', (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
    page.on('requestfailed', (r) => failed.push(`${r.failure()?.errorText} ${r.url()}`));
    const url = ORIGIN + BASE + path;
    const resp = await page.goto(url, { waitUntil: 'load', timeout: 45000 });
    await page.waitForTimeout(600);
    const info = await page.evaluate(async () => {
      await document.fonts.ready;
      const h1 = document.querySelector('h1');
      const imgs = [...document.images];
      const brokenImgs = imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src);
      const tel = [...document.querySelectorAll('a[href^="tel:"]')].map((a) => a.getAttribute('href'));
      const wa = [...document.querySelectorAll('a[href*="wa.me/"]')].map((a) => a.getAttribute('href'));
      const css = [...document.styleSheets].flatMap((s) => { try { return [...s.cssRules].filter((r) => r.type === 5).map((r) => r.style.fontFamily); } catch { return []; } });
      return {
        title: document.title,
        h1: h1 ? h1.textContent.trim().slice(0, 40) : null,
        h1Font: h1 ? getComputedStyle(h1).fontFamily : null,
        dir: getComputedStyle(document.documentElement).direction,
        fontsStatus: document.fonts.status,
        cairoLoaded: document.fonts.check('16px Cairo'),
        faceFamilies: [...new Set(css)].slice(0, 4),
        imgCount: imgs.length,
        brokenImgs: brokenImgs.slice(0, 6),
        brokenImgCount: brokenImgs.length,
        tel: [...new Set(tel)],
        waCount: wa.length,
        waSample: wa.length ? wa[0].slice(0, 60) : null,
        bgBody: getComputedStyle(document.body).backgroundColor,
        scrollW: document.documentElement.scrollWidth,
        clientW: document.documentElement.clientWidth,
      };
    });
    await page.screenshot({ path: `previews/pages/${name}-${vpName}.png`, fullPage: false });
    total404 += bad.length; totalFailed += failed.length;
    report.push({ vp: vpName, page: name, status: resp?.status(), bad, failed, ...info });
    await page.close();
  }
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify(report, null, 1));
console.log('TOTAL_HTTP_4XX_5XX=' + total404, 'TOTAL_REQUEST_FAILED=' + totalFailed);
