import { chromium } from 'playwright';
const b = await chromium.launch();
const tags = ['0-cairo','a-amiri','b-reem','c-messiri'];
const out = {};
for (const tag of tags) {
  const url = `http://localhost:8815/var-${tag}.html`;
  // desktop 1440x900 at 1x
  let p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => document.querySelectorAll('[data-rv]').forEach(e => e.classList.add('in')));
  await p.addStyleTag({ content: '[data-rv]{transition:none !important;opacity:1 !important;transform:none !important}' });
  await p.waitForTimeout(700);
  out[tag] = await p.evaluate(() => {
    const h1 = document.querySelector('.hero h1');
    const cs = getComputedStyle(h1);
    const r = h1.getBoundingClientRect();
    const rng = document.createRange(); rng.selectNodeContents(h1);
    const lines = [...rng.getClientRects()].filter(x => x.width > 1).length;
    return { font: cs.fontFamily, weight: cs.fontWeight, box: [Math.round(r.width), Math.round(r.height)], lines,
             loaded: document.fonts.check(`700 40px ${cs.fontFamily.split(',')[0]}`) };
  });
  await p.screenshot({ path: `previews/var-${tag}-desk.png` });
  await p.close();
  // phone 390x844 at 2x
  p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => document.querySelectorAll('[data-rv]').forEach(e => e.classList.add('in')));
  await p.addStyleTag({ content: '[data-rv]{transition:none !important;opacity:1 !important;transform:none !important}' });
  await p.waitForTimeout(700);
  await p.screenshot({ path: `previews/var-${tag}-phone.png` });
  await p.close();
  // headline crop at 2x
  p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => document.querySelectorAll('[data-rv]').forEach(e => e.classList.add('in')));
  await p.addStyleTag({ content: '[data-rv]{transition:none !important;opacity:1 !important;transform:none !important}' });
  await p.waitForTimeout(600);
  await p.locator('.hero h1').screenshot({ path: `previews/var-${tag}-head.png` });
  await p.close();
}
await b.close();
console.log(JSON.stringify(out, null, 1));
