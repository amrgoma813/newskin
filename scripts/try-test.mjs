import { chromium } from 'playwright';
import fs from 'node:fs';

const BASE = 'http://127.0.0.1:8811';
const OUT = '/downloads/newskin/previews';
const PHOTO = '/downloads/newskin/public/img/kitchen-work.jpg';

const requests = [];
const errors = [];

async function dragCorner(page, from, to, holdShot) {
  const box = await page.locator('#cv').boundingBox();
  const P = (fx, fy) => ({ x: box.x + fx * box.width, y: box.y + fy * box.height });
  const a = P(...from), b = P(...to);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps: 12 });
  await page.waitForTimeout(120);
  if (holdShot) await page.screenshot({ path: `${OUT}/${holdShot}`, clip: { x: box.x - 10, y: box.y - 10, width: box.width + 20, height: box.height + 20 } });
  await page.mouse.up();
  await page.waitForTimeout(120);
}

async function run(width, height, tag, mobile) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: mobile ? 2 : 1,
    isMobile: mobile, hasTouch: mobile,
    locale: 'ar-EG',
    acceptDownloads: true,
  });
  const page = await ctx.newPage();
  page.on('request', (r) => requests.push({ tag, method: r.method(), url: r.url(), type: r.resourceType() }));
  page.on('pageerror', (e) => errors.push(`${tag} pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${tag} console: ${m.text()}`); });

  await page.goto(`${BASE}/store/try/`, { waitUntil: 'load' });
  await page.waitForTimeout(300);
  const beforeUpload = requests.length;

  // 1) real upload through the file input
  await page.setInputFiles('#file', PHOTO);
  await page.waitForTimeout(700);
  const afterUpload = requests.length;

  // 2) pick a design
  await page.locator('#picker button').first().click();
  await page.waitForTimeout(600);

  // 3) drag the top-left corner inward, screenshot the loupe while holding
  await dragCorner(page, [0.18, 0.22], [0.26, 0.30], mobile ? null : 'try2-loupe-1280.png');

  // 4) set wall + repeat so the size readout is real
  await page.fill('#wall', '320');
  await page.dispatchEvent('#wall', 'input');
  await page.fill('#repeat', '53');
  await page.dispatchEvent('#repeat', 'input');
  await page.waitForTimeout(400);

  // 5) erase a strip along the bottom (cabinet stays in front)
  await page.click('#m-erase');
  const box = await page.locator('#cv').boundingBox();
  await page.mouse.move(box.x + box.width * 0.30, box.y + box.height * 0.86);
  await page.mouse.down();
  for (let i = 0; i <= 10; i++) {
    await page.mouse.move(box.x + box.width * (0.30 + i * 0.035), box.y + box.height * (0.86 - i * 0.002), { steps: 2 });
  }
  await page.mouse.up();
  await page.waitForTimeout(300);
  if (!mobile) await page.screenshot({ path: `${OUT}/try2-erase-1280.png`, clip: { x: box.x - 10, y: box.y - 10, width: box.width + 20, height: box.height + 20 } });

  // 6) compare mode, move the divider
  await page.click('#m-compare');
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.38, box.y + box.height * 0.5, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  if (!mobile) await page.screenshot({ path: `${OUT}/try2-compare-1280.png`, clip: { x: box.x - 10, y: box.y - 10, width: box.width + 20, height: box.height + 20 } });

  // 7) back to corners for the "in use" shot
  await page.click('#m-corners');
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/${tag}.png`, fullPage: false });
  await page.screenshot({ path: `${OUT}/${tag}-full.png`, fullPage: true });

  // 8) export: download fallback path, then inspect the file
  let exportInfo = null;
  if (!mobile) {
    const [dl] = await Promise.all([
      page.waitForEvent('download', { timeout: 15000 }),
      page.click('#download'),
    ]);
    const p = `${OUT}/try2-export.png`;
    await dl.saveAs(p);
    exportInfo = { suggested: dl.suggestedFilename(), bytes: fs.statSync(p).size };
  }

  const afterAll = requests.length;
  const networkAfterPhoto = requests.slice(afterUpload).filter((r) => r.method !== 'GET');
  const consoleState = await page.evaluate(() => ({
    canvas: (() => { const c = document.getElementById('cv'); return { w: c.width, h: c.height }; })(),
    readout: document.getElementById('readout').textContent,
    chosen: document.getElementById('chosen').textContent,
    shareSupported: typeof navigator.canShare === 'function' && navigator.canShare({ files: [new File([new Blob(['x'])], 'a.png', { type: 'image/png' })] }),
    toolsVisible: !document.getElementById('tools').classList.contains('hidden'),
  }));

  await browser.close();
  return { beforeUpload, afterUpload, afterAll, networkAfterPhoto, consoleState, exportInfo };
}

const r1280 = await run(1280, 900, 'try2-1280', false);
const r390 = await run(390, 844, 'try2-390', true);

console.log(JSON.stringify({ r1280, r390, errors, nonGetRequests: requests.filter((r) => r.method !== 'GET') }, null, 2));
