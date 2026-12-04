import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:8811';
const OUT = '/downloads/newskin/previews';
const KITCHEN = '/downloads/newskin/public/img/kitchen-work.jpg';
const errors = [];

const boxNow = (page) => page.locator('#cv').boundingBox();
async function elShot(page, name) {
  await page.evaluate(() => document.getElementById('cv').scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(500);
  const b = await boxNow(page);
  const vh = page.viewportSize().height;
  const y = Math.max(0, b.y), h = Math.min(b.height, vh - y);
  await page.screenshot({ path: `${OUT}/${name}`, clip: { x: b.x, y, width: b.width, height: h } });
}

async function setVal(page, sel, v) {
  await page.evaluate(([s, val]) => {
    const el = document.querySelector(s);
    el.value = val;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, [sel, v]);
  await page.waitForTimeout(150);
}

async function dragTo(page, from, to) {
  const box = await boxNow(page);
  await page.mouse.move(box.x + from[0] * box.width, box.y + from[1] * box.height);
  await page.mouse.down();
  await page.mouse.move(box.x + to[0] * box.width, box.y + to[1] * box.height, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(120);
}

async function setQuad(page, pts) {
  const start = [[0.18, 0.22], [0.82, 0.22], [0.82, 0.72], [0.18, 0.72]];
  for (let i = 0; i < 4; i++) await dragTo(page, start[i], pts[i]);
  await page.waitForTimeout(250);
}

async function stroke(page, pts) {
  const box = await boxNow(page);
  const P = ([fx, fy]) => ({ x: box.x + fx * box.width, y: box.y + fy * box.height });
  const s = P(pts[0]);
  await page.mouse.move(s.x, s.y);
  await page.mouse.down();
  for (let i = 1; i < pts.length; i++) {
    const p = P(pts[i]);
    await page.mouse.move(p.x, p.y, { steps: 10 });
  }
  await page.mouse.up();
  await page.waitForTimeout(150);
}

// ---------- desktop: same living-room wall at light 100 and 80 ----------
{
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'ar-EG' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`desk: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`desk console: ${m.text()}`); });
  await page.goto(`${BASE}/store/try/`, { waitUntil: 'load' });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  await page.locator('[data-sample]').nth(2).click();
  await page.waitForTimeout(1000);
  await page.locator('#picker button').nth(1).click();
  await page.waitForTimeout(800);
  await setQuad(page, [[0.060, 0.20], [0.290, 0.20], [0.290, 0.57], [0.060, 0.57]]);
  await setVal(page, '#wall', '140');
  await setVal(page, '#repeat', '70');
  await page.waitForTimeout(400);
  await elShot(page, 'try3b-100.png');
  await setVal(page, '#light', '90');
  await page.waitForTimeout(300);
  await elShot(page, 'try3b-90.png');
  await setVal(page, '#light', '100');
  await page.waitForTimeout(300);

  // erase the lamp, then the compare divider
  await setVal(page, '#brush', '26');
  await page.click('#m-erase');
  await page.waitForTimeout(200);
  await stroke(page, [[0.248, 0.30], [0.262, 0.44], [0.262, 0.60]]);
  await stroke(page, [[0.243, 0.31], [0.267, 0.45]]);
  await page.waitForTimeout(300);
  await elShot(page, 'try3-erase-1280.png');
  await page.click('#m-compare');
  const box = await boxNow(page);
  await page.mouse.move(box.x + box.width * 0.155, box.y + box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.152, box.y + box.height * 0.5, { steps: 4 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  await elShot(page, 'try3-compare-1280.png');

  await page.click('#m-corners');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/try3-1280.png` });
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), page.click('#download')]);
  await dl.saveAs(`${OUT}/try3-export.png`);
  console.log('desk', JSON.stringify(await page.evaluate(() => ({
    readout: document.getElementById('readout').textContent,
    light: document.getElementById('light').value,
    label: document.querySelector('#lightv').parentElement.textContent.trim().slice(0, 40),
  }))));
  await browser.close();
}

// ---------- mobile: kitchen photo, one tap on الحيطة كلها ----------
{
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'ar-EG' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`mob: ${e.message}`));
  await page.goto(`${BASE}/store/try/`, { waitUntil: 'load' });
  await page.waitForTimeout(400);
  await page.setInputFiles('#file', KITCHEN);
  await page.waitForTimeout(1000);
  await page.locator('#picker button').nth(1).click();
  await page.waitForTimeout(800);
  await page.evaluate(() => document.getElementById('cv').scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(300);
  await setQuad(page, [[0.22, 0.22], [0.62, 0.22], [0.62, 0.60], [0.22, 0.60]]);
  await page.waitForTimeout(200);
  await elShot(page, 'try3-390-quad.png');
  await page.click('#m-full');
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/try3-390-full.png` });
  await elShot(page, 'try3-390-wall.png');
  console.log('mobile', JSON.stringify(await page.evaluate(() => ({
    readout: document.getElementById('readout').textContent,
    light: document.getElementById('light').value,
  }))));
  await browser.close();
}

console.log('errors:', JSON.stringify(errors));
