import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({viewport:{width:1360,height:1400},deviceScaleFactor:2});
await p.goto('http://localhost:8811/store/try/',{waitUntil:'networkidle'});
await p.waitForTimeout(1000);
const sample = p.locator('img[src*="kitchen-work"]').first();
console.log('sample count', await sample.count());
if (await sample.count()) { await sample.click({force:true}); console.log('sample clicked'); }
await p.waitForTimeout(2500);
const d = p.locator('img[src*="designs"], img[src*="marble"]').first();
console.log('design count', await d.count());
if (await d.count()) { await d.click({force:true}); console.log('design clicked'); }
await p.waitForTimeout(2500);
await p.screenshot({path:'previews/try-live-desk.png',fullPage:false});
console.log('shot ok');
await b.close();
