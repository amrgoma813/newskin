import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext();
const p = await ctx.newPage();
await p.goto('http://127.0.0.1:8811/store/', { waitUntil: 'networkidle' });

const reg = await p.evaluate(async () => {
  if (!('serviceWorker' in navigator)) return 'no sw api';
  const r = await navigator.serviceWorker.ready;
  return 'scope=' + r.scope + ' state=' + (r.active && r.active.state);
});
console.log('SW:', reg);

const man = await p.evaluate(async () => {
  const res = await fetch('/manifest.webmanifest');
  const j = await res.json();
  const icons = await Promise.all(j.icons.map(async (i) => (await fetch(i.src)).status));
  return { status: res.status, name: j.name, display: j.display, dir: j.dir, start: j.start_url, icons };
});
console.log('manifest:', JSON.stringify(man));

await ctx.setOffline(true);
await p.reload({ waitUntil: 'domcontentloaded' });
await p.waitForTimeout(800);
const offline = await p.evaluate(() => ({
  title: document.title,
  h1: (document.querySelector('h1') || {}).textContent || null,
  dir: document.documentElement.dir,
  css: !!document.querySelector('link[rel=stylesheet]') && getComputedStyle(document.querySelector('h1')).fontFamily,
}));
console.log('offline reload:', JSON.stringify(offline));
await ctx.setOffline(false);
await b.close();
