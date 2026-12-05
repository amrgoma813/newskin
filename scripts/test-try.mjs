import { chromium } from 'playwright';
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1360,height:1000},locale:'ar-EG'});
const p=await ctx.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8811/store/try/',{waitUntil:'load'});
await p.waitForTimeout(800);
const inputs=await p.$$('input[type=file]');
console.log('file inputs:',inputs.length);
if(inputs.length){
  await inputs[0].setInputFiles('public/img/designs/marble-cream.jpg');
  await p.waitForTimeout(1500);
}
const canvases=await p.$$('canvas');
console.log('canvases:',canvases.length);
const stat=await p.evaluate(()=>{
  const c=document.querySelector('canvas');
  if(!c) return 'no canvas';
  const g=c.getContext('2d');
  const d=g.getImageData(0,0,c.width,c.height).data;
  let sum=0,n=0,uniq=new Set();
  for(let i=0;i<d.length;i+=4000){sum+=d[i]+d[i+1]+d[i+2];n++;uniq.add(d[i]+','+d[i+1]+','+d[i+2]);}
  return {w:c.width,h:c.height,avg:Math.round(sum/(n*3)),distinct:uniq.size};
});
console.log('canvas stat:',JSON.stringify(stat));
// pick a design and see if it changes the canvas
const before=JSON.stringify(stat);
const chips=await p.$$('[data-code], .design-chip, button');
console.log('buttons:',chips.length);
const link=await p.evaluate(()=>{const a=[...document.querySelectorAll('a')].map(x=>x.href).filter(h=>h.includes('wa.me'));return a.length});
console.log('wa links:',link);
await p.screenshot({path:'/downloads/newskin/previews/try-test.png'});
console.log('errors:',errs.join(' | ')||'none');
await b.close();
