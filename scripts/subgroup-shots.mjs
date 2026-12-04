import { chromium } from 'playwright';
const b = await chromium.launch();
const jobs=[['kids-1280','/store/category/kids/',1280],['kids-390','/store/category/kids/',390],['lib-1280','/store/category/',1280],['lib-390','/store/category/',390]];
for (const [name,path,w] of jobs){
  const p=await b.newPage({viewport:{width:w,height:900}});
  await p.goto('http://127.0.0.1:8811'+path,{waitUntil:'networkidle'});
  await p.waitForTimeout(300);
  await p.screenshot({path:`previews/${name}.png`,fullPage:true});
  await p.close();
}
await b.close(); console.log('ok');
