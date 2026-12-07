// S2 type audit: what face and which weights actually render on the built pages.
import { chromium } from 'playwright';

const pages = [['/', 'home'], ['/store/', 'store'], ['/store/category/', 'category'],
  ['/store/custom/', 'custom'], ['/store/try/', 'try'], ['/store/design/NS-MRB-0001/', 'design']];
const b = await chromium.launch();
for (const [path, name] of pages) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  await p.goto('http://127.0.0.1:8899' + path, { waitUntil: 'networkidle' });
  const audit = await p.evaluate(() => {
    const fams = {}, weights = {};
    const sheets = [...document.styleSheets].map(s => s.href).filter(Boolean);
    for (const el of document.querySelectorAll('body *')) {
      const hasText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
      if (!hasText) continue;
      const cs = getComputedStyle(el);
      const fam = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim();
      fams[fam] = (fams[fam] || 0) + 1;
      weights[cs.fontWeight] = (weights[cs.fontWeight] || 0) + 1;
    }
    const faces = [...new Set([...document.fonts].map(f => f.family + ' ' + f.weight))];
    return { fams, weights, sheets, faces };
  });
  const bad = Object.keys(audit.weights).filter(w => !['400', '600', '700'].includes(w));
  console.log(`${name.padEnd(9)} faces=${JSON.stringify(audit.fams)} weights=${JSON.stringify(audit.weights)} off-scale=[${bad}] sheets=${audit.sheets.length} loadedFaces=${JSON.stringify(audit.faces)}`);
  await ctx.close();
}
await b.close();
