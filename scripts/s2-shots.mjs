import { chromium } from 'playwright';
const tag = process.argv[2] || 'shot';
const onlyW = process.argv[3] ? Number(process.argv[3]) : 0;
const pages = [['/', 'home'], ['/store/', 'store'], ['/store/category/', 'category'], ['/store/custom/', 'custom'], ['/store/try/', 'try'], ['/store/design/NS-MRB-0001/', 'design']];
const b = await chromium.launch();
const report = [];
for (const [w, dsf, mob] of [[1440, 1, false], [390, 2, true]]) {
  if (onlyW && onlyW !== w) continue;
  for (const [path, name] of pages) {
    const ctx = await b.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 }, deviceScaleFactor: dsf, isMobile: mob, hasTouch: mob });
    const p = await ctx.newPage();
    const errs = [];
    p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 120)); });
    p.on('requestfailed', r => errs.push('reqfail: ' + r.url().slice(0, 120)));
    p.on('response', r => { if (r.status() >= 400) errs.push('http' + r.status() + ': ' + r.url().slice(0, 120)); });
    await p.goto('http://127.0.0.1:8899' + path, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.querySelectorAll('[data-rv],[data-reveal]').forEach(e => e.classList.add('in', 'is-in')));
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 50)); } window.scrollTo(0, 0); });
    // every image must be decoded before the shot, or lazy tiles come out blank
    await p.evaluate(async () => {
      const imgs = [...document.images];
      imgs.forEach((i) => { i.loading = 'eager'; });
      await Promise.race([
        Promise.all(imgs.map((i) => i.decode().catch(() => {}))),
        new Promise((r) => setTimeout(r, 5000)),
      ]);
    });
    await p.waitForTimeout(900);
    const file = `previews/s2/${tag}-${name}-${w}.png`;
    await p.screenshot({ path: file, fullPage: true });
    const h = await p.evaluate(() => document.body.scrollHeight);
    report.push({ file, h, errs });
    await ctx.close();
  }
}
await b.close();
for (const r of report) console.log(`${r.file}  height=${r.h}  errors=${r.errs.length ? r.errs.join(' | ') : 'none'}`);
