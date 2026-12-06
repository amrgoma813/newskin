import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await p.goto('http://127.0.0.1:8899/', { waitUntil: 'networkidle' });
await p.evaluate(() => document.querySelector('.places').scrollIntoView({ block: 'start' }));
await p.waitForTimeout(1200);
await p.evaluate(async () => { for (let y = 0; y < 2200; y += 200) { window.scrollBy(0, 200); await new Promise(r => setTimeout(r, 60)); } });
await p.waitForTimeout(800);
await p.locator('.places').screenshot({ path: 'previews/qa2-places-phone.png' });
await p.locator('.studio').scrollIntoViewIfNeeded();
await p.waitForTimeout(900);
await p.locator('.studio').screenshot({ path: 'previews/qa2-studio-phone.png' });
const info = await p.evaluate(() => {
  const tiles = [...document.querySelectorAll('.places img')].map(i => ({ src: i.currentSrc.split('/').pop(), ok: i.complete && i.naturalWidth > 0 }));
  const studio = document.querySelector('.studio-photo img');
  return { tiles, studio: studio.currentSrc.split('/').pop(), studioOk: studio.complete && studio.naturalWidth > 0 };
});
console.log(JSON.stringify(info));
await b.close();
