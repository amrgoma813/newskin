import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [name,w] of [['sec-1280',1280],['sec-390',390]]) {
  const p = await b.newPage({ viewport:{width:w,height:900} });
  await p.goto('http://127.0.0.1:8811/store/category/',{waitUntil:'networkidle'});
  await p.waitForTimeout(300);
  const el = await p.$('h2:has-text("ديكورات المطابخ")');
  const box = await el.boundingBox();
  await p.screenshot({path:`previews/${name}.png`, clip:{x:0,y:Math.max(0,box.y-16),width:w,height:1300}});
  await p.close();
}
await b.close(); console.log('ok');
