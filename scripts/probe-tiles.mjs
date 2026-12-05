import { chromium } from 'playwright';
const b = await chromium.launch();
for (const w of [1440, 390]) {
  const p = await b.newPage({ viewport: { width: w, height: 1000 }, deviceScaleFactor: 2 });
  await p.goto('http://localhost:8811/home-stage2.html', { waitUntil: 'networkidle' });
  await p.waitForTimeout(400);
  const out = await p.evaluate(() => [...document.querySelectorAll('.tile')].map(t => {
    const img = t.querySelector('img'); const r = t.getBoundingClientRect(); const ir = img.getBoundingClientRect();
    const cs = getComputedStyle(img);
    return { alt: img.alt, card: [Math.round(r.width), Math.round(r.height)], img: [Math.round(ir.width), Math.round(ir.height)],
      offL: Math.round(ir.left - r.left), offT: Math.round(ir.top - r.top), fit: cs.objectFit, pos: cs.objectPosition,
      nat: [img.naturalWidth, img.naturalHeight], complete: img.complete };
  }));
  console.log(w, JSON.stringify(out, null, 1));
  await p.close();
}
await b.close();
