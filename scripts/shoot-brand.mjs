import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [w,name] of [[1360,'desktop'],[390,'phone']]) {
  const p = await b.newPage({viewport:{width:w,height:1000},deviceScaleFactor:2});
  await p.goto('http://localhost:8811/brand-stage1.html',{waitUntil:'networkidle'});
  await p.waitForTimeout(500);
  await p.screenshot({path:`previews/brand-stage1-${name}.png`,fullPage:true});
  const box = await p.evaluate(()=>({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight}));
  console.log(name, JSON.stringify(box));
  await p.close();
}
await b.close();
