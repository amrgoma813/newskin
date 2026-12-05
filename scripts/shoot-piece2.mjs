import { chromium } from 'playwright';
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1360,height:1600},locale:'ar-EG'});
const p=await ctx.newPage();
await p.goto('http://127.0.0.1:8811/store/design/NS-KIT-0006/',{waitUntil:'load'});
await p.waitForTimeout(900);
await p.screenshot({path:'/downloads/newskin/previews/piece-grades.png'});
console.log('ok');
await b.close();
