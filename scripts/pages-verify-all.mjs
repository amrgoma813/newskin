// Serves dist-pages under /newskin/ and crawls every page: 404s, broken images, fonts, search, links.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
const BASE = '/newskin', PORT = 8898, DIR = 'dist-pages';
mkdirSync('/tmp/pv/srv', { recursive: true });
import { rmSync, symlinkSync } from 'node:fs';
rmSync('/tmp/pv/srv/newskin', { force: true }); symlinkSync(process.cwd() + '/' + DIR, '/tmp/pv/srv/newskin');
const srv = spawn('python3', ['-m', 'http.server', String(PORT), '-d', '/tmp/pv/srv'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1500));
const walk = (d, o = []) => { for (const n of readdirSync(d)) { const p = join(d, n); statSync(p).isDirectory() ? walk(p, o) : o.push(p); } return o; };
const pages = walk(DIR).filter((f) => f.endsWith('index.html')).map((f) => '/' + relative(DIR, f).replace(/index\.html$/, ''));
const b = await chromium.launch();
const res = { pages: pages.length, http4xx: [], failed: [], brokenImg: [], consoleErr: [], noCairo: [], overflow: [], deadLinks: [] };
const seenLinks = new Set();
for (const [vp, w, mob] of [['390', 390, true], ['1440', 1440, false]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 844 }, isMobile: mob, hasTouch: mob });
  for (const path of pages) {
    const pg = await ctx.newPage();
    pg.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('favicon')) res.http4xx.push(r.status() + ' ' + r.url()); });
    pg.on('requestfailed', (r) => res.failed.push(r.url()));
    pg.on('console', (m) => { if (m.type() === 'error') res.consoleErr.push(path + ' ' + m.text().slice(0, 120)); });
    pg.on('pageerror', (e) => res.consoleErr.push(path + ' PAGEERR ' + String(e).slice(0, 120)));
    await pg.goto(`http://127.0.0.1:${PORT}${BASE}${path}`, { waitUntil: 'load' });
    await pg.evaluate(async () => { document.fonts.ready; window.scrollTo(0, document.body.scrollHeight); });
    await pg.waitForTimeout(250);
    const i = await pg.evaluate(async () => {
      await document.fonts.ready;
      const imgs = [...document.images].filter((x) => x.getAttribute('src') && x.complete && x.naturalWidth === 0);
      return { broken: imgs.map((x) => x.getAttribute('src')), cairo: document.fonts.check('16px Cairo'), ov: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        links: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')).filter((h) => h.startsWith('/')) };
    });
    i.broken.forEach((s) => res.brokenImg.push(vp + ' ' + path + ' ' + s));
    if (!i.cairo) res.noCairo.push(path); if (i.ov > 0) res.overflow.push(vp + ' ' + path + ' +' + i.ov);
    i.links.forEach((h) => seenLinks.add(h.split('#')[0].split('?')[0]));
    await pg.close();
  }
  await ctx.close();
}
for (const l of seenLinks) { if (!l.startsWith(BASE + '/')) { res.deadLinks.push(l); continue; } const r = await fetch(`http://127.0.0.1:${PORT}${l}`); if (r.status >= 400) res.deadLinks.push(r.status + ' ' + l); }
// search under the subpath
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const pg = await ctx.newPage();
await pg.goto(`http://127.0.0.1:${PORT}${BASE}/store/category/`, { waitUntil: 'load' });
await pg.waitForSelector('#search .pagefind-ui__search-input', { timeout: 8000 });
const out = { search: {}, searchInputs: await pg.evaluate(() => document.querySelectorAll('#search input').length) };
for (const q of ['رخام', 'NS-MRB-0001', 'تيرازو']) {
  await pg.fill('#search .pagefind-ui__search-input', q); await pg.waitForTimeout(2200);
  out.search[q] = await pg.evaluate(() => document.querySelectorAll('#search .pagefind-ui__result').length);
}
const sr = await pg.evaluate(() => [...document.querySelectorAll('#search .pagefind-ui__result-link')].slice(0, 3).map((a) => a.getAttribute('href')));
out.searchLinksSample = sr;
await b.close(); srv.kill();
console.log(JSON.stringify({ ...res, http4xx: res.http4xx.slice(0, 8), failed: res.failed.slice(0, 5), ...out, deadLinkCount: res.deadLinks.length, deadLinks: res.deadLinks.slice(0, 8), seenLinks: seenLinks.size }, null, 1));
const ok = !res.http4xx.length && !res.failed.length && !res.brokenImg.length && !res.noCairo.length && !res.overflow.length && !res.deadLinks.length && out.searchInputs === 1 && Object.values(out.search).every((n) => n > 0);
console.log(ok ? 'VERIFY OK' : 'VERIFY FAILED'); process.exit(ok ? 0 : 1);
