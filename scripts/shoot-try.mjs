import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [w,name] of [[1360,'desk'],[390,'phone']]) {
  const p = await b.newPage({viewport:{width:w,height:900},deviceScaleFactor:2});
  await p.goto('http://localhost:8811/store/try/',{waitUntil:'networkidle'});
  await p.waitForTimeout(1200);
  await p.screenshot({path:`previews/try-${name}.png`,fullPage:false});
  console.log(name,'ok');
  await p.close();
}
await b.close();
