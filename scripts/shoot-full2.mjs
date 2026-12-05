import { chromium } from 'playwright';
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1360,height:2400},locale:'ar-EG'});
const p=await ctx.newPage();
await p.goto('http://127.0.0.1:8811/store/design/NS-MRB-0003/',{waitUntil:'load'});
await p.waitForTimeout(1000);
await p.screenshot({path:'/downloads/newskin/previews/range-full.png'});
console.log('ok');
await b.close();
