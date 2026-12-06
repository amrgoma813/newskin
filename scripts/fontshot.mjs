import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport:{width:1200,height:1000}, deviceScaleFactor:2 });
await p.goto('http://127.0.0.1:8899/cmp.html',{waitUntil:'networkidle'});
await p.evaluate(()=>document.fonts.ready);
await p.waitForTimeout(2500);
const rows = await p.$$('.row');
console.log('rows found', rows.length);
for (const r of rows){
  const id = await r.getAttribute('id');
  await r.screenshot({path:`/downloads/fontq/rows/${id}.png`});
}
await b.close();
