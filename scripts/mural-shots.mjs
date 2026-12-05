import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const shots = [
  ['/store/category/murals/', 'murals-390.png'],
  ['/store/category/', 'library-390.png'],
  ['/store/design/NS-GLD-0001/', 'mural-design-390.png'],
  ['/store/design/NS-KID-0002/', 'mural-design-manga-390.png'],
];
for (const [url, out] of shots) {
  await page.goto('http://127.0.0.1:8811' + url, { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(900);
  await page.screenshot({ path: '/downloads/' + out, fullPage: true });
  console.log('shot', out);
}
const d = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await d.goto('http://127.0.0.1:8811/store/category/murals/', { waitUntil: 'networkidle' });
await d.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } window.scrollTo(0,0); });
await d.waitForTimeout(900);
await d.screenshot({ path: '/downloads/murals-1280.png', fullPage: true });
console.log('shot desktop');
await browser.close();
