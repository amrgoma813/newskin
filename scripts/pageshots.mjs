import { chromium } from 'playwright';
const b = await chromium.launch();
const jobs = [
  ['/store/category/','store-category-desk',1440,900,1],
  ['/store/category/','store-category-phone',390,844,2],
  ['/store/design/NS-ARB-0002/','store-design-desk',1440,900,1],
  ['/store/custom/','store-custom-phone',390,844,2],
  ['/store/try/','store-try-phone',390,844,2],
];
for (const [url,name,w,h,dsf] of jobs){
  const p = await b.newPage({viewport:{width:w,height:h}, deviceScaleFactor:dsf, isMobile: w<500, hasTouch: w<500});
  await p.goto('http://127.0.0.1:8899'+url, {waitUntil:'networkidle'});
  await p.waitForTimeout(700);
  await p.screenshot({path:`/downloads/newskin/previews/qa-${name}.png`, fullPage:false});
  const m = await p.evaluate(()=>({h:document.querySelector('header')?.getBoundingClientRect().height, docW:document.documentElement.scrollWidth, vw:window.innerWidth, title:document.title}));
  console.log(name, JSON.stringify(m));
  await p.close();
}
await b.close();
