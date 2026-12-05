import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [w,name] of [[1360,'desktop'],[390,'phone']]) {
  const p = await b.newPage({viewport:{width:w,height:1000},deviceScaleFactor:2});
  await p.goto('http://localhost:8811/home-stage2.html',{waitUntil:'networkidle'});
  await p.waitForTimeout(600);
  await p.screenshot({path:`previews/home-stage2-${name}.png`,fullPage:true});
  console.log(name, await p.evaluate(()=>document.documentElement.scrollHeight));
  await p.close();
}
await b.close();
