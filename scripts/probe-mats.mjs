import { chromium } from 'playwright';
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
await pg.goto('http://localhost:8899/index.html', { waitUntil: 'networkidle' });
const r = await pg.evaluate(() => {
  const m = document.querySelector('.mats');
  const im = m.querySelector('img');
  const cs = getComputedStyle(im);
  return { mats: m.getBoundingClientRect().toJSON(), img: im.getBoundingClientRect().toJSON(),
    w: cs.width, h: cs.height, ar: cs.aspectRatio, of: cs.objectFit, disp: cs.display,
    parentDisp: getComputedStyle(m.parentElement).display, parentH: m.parentElement.getBoundingClientRect().height,
    inline: document.querySelector('style')?.textContent.includes('.mats img') };
});
console.log(JSON.stringify(r, null, 1));
await b.close();
