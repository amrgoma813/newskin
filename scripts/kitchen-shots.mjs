import { chromium } from 'playwright';
const b = await chromium.launch();
const jobs = [['category-full-1280','/store/category/',1280],['category-full-390','/store/category/',390],['piece-1280','/store/design/NS-KIT-0001/',1280],['piece-390','/store/design/NS-KIT-0001/',390]];
for (const [name, path, w] of jobs) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  await p.goto('http://127.0.0.1:8811' + path, { waitUntil: 'networkidle' });
  await p.waitForTimeout(400);
  await p.screenshot({ path: `previews/${name}.png`, fullPage: true });
  await p.close();
}
await b.close(); console.log('ok');
