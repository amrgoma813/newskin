import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport:{width:1280,height:1000} });
const p = await ctx.newPage();
const errors=[]; p.on('pageerror', e=>errors.push(String(e)));
await p.goto('http://127.0.0.1:8811/store/try/', { waitUntil:'networkidle' });
await p.setInputFiles('#file', 'public/img/kitchen-work.jpg');
await p.waitForTimeout(600);
await p.locator('#picker button').nth(0).click();
await p.waitForTimeout(400);
const cv = await p.locator('#cv').boundingBox();
// drag the piece a bit
await p.mouse.move(cv.x + cv.width*0.5, cv.y + cv.height*0.45);
await p.mouse.down();
await p.mouse.move(cv.x + cv.width*0.45, cv.y + cv.height*0.40, {steps:8});
await p.mouse.up();
await p.waitForTimeout(300);
await p.screenshot({ path:'previews/try-1280.png', fullPage:true });
// quad mode: 4 taps
await p.locator('#mode-quad').click();
for (const [fx,fy] of [[0.25,0.30],[0.75,0.28],[0.78,0.62],[0.22,0.64]]) {
  await p.mouse.click(cv.x + cv.width*fx, cv.y + cv.height*fy);
  await p.waitForTimeout(150);
}
await p.waitForTimeout(300);
await p.screenshot({ path:'previews/try-quad-1280.png', fullPage:true });
const state = await p.evaluate(() => ({
  canvas: [document.getElementById('cv').width, document.getElementById('cv').height],
  hint: document.getElementById('hint').textContent,
  chosen: document.getElementById('chosen').textContent,
}));
console.log(JSON.stringify({state, errors}, null, 1));
await ctx.close();
// mobile
const m = await b.newContext({ viewport:{width:390,height:844}, hasTouch:true, isMobile:true });
const mp = await m.newPage();
await mp.goto('http://127.0.0.1:8811/store/try/', { waitUntil:'networkidle' });
await mp.setInputFiles('#file', 'public/img/kitchen-work.jpg');
await mp.waitForTimeout(600);
await mp.locator('#picker button').nth(2).click();
await mp.waitForTimeout(400);
await mp.screenshot({ path:'previews/try-390.png', fullPage:true });
await m.close();
await b.close();
