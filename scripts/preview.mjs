import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:8811';
const out = process.argv[2] || '/downloads/newskin/previews';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();

async function shot(name, path, w, h, opts = {}) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  const res = await page.goto(base + path, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  const info = await page.evaluate(() => ({
    dir: document.documentElement.dir,
    scrollW: document.documentElement.scrollWidth,
    innerW: window.innerWidth,
    h: document.documentElement.scrollHeight,
  }));
  if (opts.section) {
    const el = await page.$(opts.section);
    await el.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${out}/${name}.png`, clip: await el.boundingBox() });
  } else {
    await page.screenshot({ path: `${out}/${name}.png`, fullPage: !!opts.full });
  }
  console.log(name, res.status(), JSON.stringify(info));
  await page.close();
}

async function sliderShot(name, path, w, h) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  await page.goto(base + path, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  const box = await page.$('#ba');
  await box.scrollIntoViewIfNeeded();
  await page.evaluate(() => {
    const r = document.querySelector('.ba-range');
    r.value = 25;
    r.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.waitForTimeout(400);
  const pos = await page.evaluate(() => document.getElementById('ba').style.getPropertyValue('--pos'));
  const clip = await page.evaluate(() => getComputedStyle(document.querySelector('.ba-before')).clipPath);
  await page.screenshot({ path: `${out}/${name}.png`, clip: await box.boundingBox() });
  console.log(name, 'pos=' + pos, 'clip=' + clip);
  await page.close();
}

const only = process.argv[3];
if (!only || only === 'store') {
  await shot('store-1280-full', '/store/', 1280, 900, { full: true });
  await shot('store-1280-hero', '/store/', 1280, 860);
  await shot('store-390-full', '/store/', 390, 844, { full: true });
  await shot('store-390-hero', '/store/', 390, 844);
  await sliderShot('store-1280-slider25', '/store/', 1280, 900);
}
if (!only || only === 'site') {
  await shot('landing-390-full', '/', 390, 844, { full: true });
  await shot('landing-390-hero', '/', 390, 844);
  await shot('landing-1280-full', '/', 1280, 900, { full: true });
  await shot('app-screens', '/app/', 1600, 900, { section: 'main' });
}
await browser.close();
