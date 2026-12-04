import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [name, w] of [['home-1280', 1280], ['home-390', 390]]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  await p.goto('http://127.0.0.1:8811/store/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(400);
  await p.screenshot({ path: `previews/${name}.png`, fullPage: true });
  await p.close();
}
await b.close(); console.log('ok');
