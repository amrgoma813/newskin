import { chromium } from 'playwright';
const base = process.env.BASE || 'http://127.0.0.1:8811';
const pages = [['store','/store/'],['category','/store/category/'],['gallery','/store/gallery/'],['detail','/store/design/NS-MRB-0002/']];
const b = await chromium.launch();
for (const [name, path] of pages) {
  for (const [w, tag] of [[1280,'1280'],[390,'390']]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1 });
    await p.goto(base + path, { waitUntil: 'networkidle' });
    await p.waitForTimeout(400);
    await p.screenshot({ path: `previews/full-${name}-${tag}.png`, fullPage: true });
    await p.close();
  }
}
await b.close();
console.log('shots done');
