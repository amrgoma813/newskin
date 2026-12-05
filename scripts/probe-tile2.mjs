import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 3 });
await p.goto('http://localhost:8811/home-stage2.html', { waitUntil: 'networkidle' });
await p.waitForTimeout(400);
await p.locator('.tile').first().screenshot({ path: 'previews/tile-murals.png' });
await p.close(); await b.close();
