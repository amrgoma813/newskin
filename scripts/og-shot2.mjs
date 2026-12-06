import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
const r = await p.goto('http://127.0.0.1:8899/og-render.html', { waitUntil: 'networkidle' });
console.log('status', r.status(), 'h1s', await p.locator('h1').count());
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(400);
await p.locator('h1').screenshot({ path: '/tmp/og-head-2x.png' });
await b.close();
