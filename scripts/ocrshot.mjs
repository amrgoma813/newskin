import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 900, height: 500 }, deviceScaleFactor: 2 });
await p.goto('file://' + process.cwd() + '/tmp/ocr.html', { waitUntil: 'networkidle' });
await p.waitForTimeout(900);
await p.screenshot({ path: process.cwd() + '/tmp/ocr.png', fullPage: true });
await b.close();
console.log('shot ok');
