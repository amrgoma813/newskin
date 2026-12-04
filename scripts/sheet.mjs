import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1500, height: 520 }, deviceScaleFactor: 2 });
await p.goto('file://' + process.cwd() + '/tmp/sheet.html', { waitUntil: 'networkidle' });
await p.waitForTimeout(600);
await p.screenshot({ path: process.cwd() + '/tmp/sheet.png', fullPage: true });
await b.close();
console.log('ok');
