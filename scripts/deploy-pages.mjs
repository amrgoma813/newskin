// One command that produces the GitHub Pages site, exactly as the first deploy did.
//   node scripts/deploy-pages.mjs [--origin https://amrgoma813.github.io/newskin] [--base /newskin] [--keep-masters]
// Steps: build (css + astro + pagefind) -> rewrite root-absolute paths to the base ->
//        strip the service worker -> prune unreferenced JPEG/PNG masters -> sitemap + robots ->
//        .nojekyll -> self-check. Exits non-zero on any failed check. Does NOT push anything.
import { execSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync, rmSync, statSync, existsSync } from 'node:fs';
import { join, extname, relative } from 'node:path';

const arg = (n, d) => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : d; };
const ORIGIN = arg('--origin', 'https://amrgoma813.github.io/newskin').replace(/\/$/, '');
const BASE = arg('--base', '/newskin').replace(/\/$/, '');
const KEEP_MASTERS = process.argv.includes('--keep-masters');
const OUT = 'dist-pages';
const run = (c) => execSync(c, { stdio: 'inherit' });
const walk = (d, o = []) => { for (const n of readdirSync(d)) { const p = join(d, n); statSync(p).isDirectory() ? walk(p, o) : o.push(p); } return o; };
const fail = (m) => { console.error('DEPLOY CHECK FAILED: ' + m); process.exit(1); };

console.log('1/6 build'); rmSync('dist', { recursive: true, force: true }); run('npm run build');
if (!existsSync('dist/pagefind/pagefind-ui.js')) fail('pagefind index missing from dist');

console.log('2/6 rewrite paths -> ' + BASE); rmSync(OUT, { recursive: true, force: true });
run(`node scripts/pages-rewrite.mjs dist ${OUT} ${BASE} ${ORIGIN}`);

console.log('3/6 strip service worker');
const SW = /<script type="module">`serviceWorker`in navigator&&window\.addEventListener\(`load`,\(\)=>\{navigator\.serviceWorker\.register\(`[^`]*`\)\.catch\(\(\)=>\{\}\)\}\);<\/script>/g;
let swn = 0;
for (const f of walk(OUT).filter((f) => f.endsWith('.html'))) {
  const t = readFileSync(f, 'utf8'); const t2 = t.replace(SW, () => { swn++; return ''; });
  if (t2 !== t) writeFileSync(f, t2);
}
rmSync(join(OUT, 'sw.js'), { force: true });
const swLeft = walk(OUT).filter((f) => f.endsWith('.html') && readFileSync(f, 'utf8').includes('serviceWorker'));
if (swLeft.length) fail('service worker registration still present in ' + swLeft.slice(0, 3).join(', '));
console.log('   removed registration from ' + swn + ' pages, sw.js deleted');

console.log('4/6 prune unreferenced masters');
let pruned = 0, prunedBytes = 0;
if (!KEEP_MASTERS) {
  const files = walk(OUT);
  const text = files.filter((f) => ['.html', '.css', '.js', '.json', '.webmanifest'].includes(extname(f)) && !f.includes('/pagefind/')).map((f) => readFileSync(f, 'utf8')).join('\n');
  for (const f of files) {
    const rel = relative(OUT, f);
    if (!/^img\/.*\.(jpe?g|png)$/i.test(rel)) continue;
    const base = rel.split('/').pop();
    if (text.includes(base)) continue;            // referenced by name anywhere: keep
    prunedBytes += statSync(f).size; pruned++; rmSync(f);
  }
}
console.log(`   pruned ${pruned} files, ${(prunedBytes / 1048576).toFixed(1)} MB`);

console.log('5/6 sitemap, robots, .nojekyll');
const pages = walk(OUT).filter((f) => f.endsWith('index.html')).map((f) => relative(OUT, f).replace(/index\.html$/, '')).sort();
const urls = pages.map((p) => `  <url><loc>${ORIGIN}/${p}</loc></url>`).join('\n');
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n`);
writeFileSync(join(OUT, '.nojekyll'), '');
console.log('   ' + pages.length + ' URLs in sitemap');

console.log('6/6 self-check');
const ROOT_ABS = /(["'`(])\/(?![/*])(?!newskin\/|pagefind\/)/;
let bad = 0;
for (const f of walk(OUT)) {
  if (!['.html', '.css', '.webmanifest'].includes(extname(f)) || f.includes('/pagefind/')) continue;
  const m = readFileSync(f, 'utf8').split('\n').join(' ');
  const hits = m.match(new RegExp(ROOT_ABS.source.replace('(?!newskin\\/|pagefind\\/)', `(?!${BASE.slice(1)}\\/|pagefind\\/)`), 'g'));
  if (hits) { bad += hits.length; console.error('   root-absolute in ' + f + ': ' + hits.slice(0, 3)); }
}
if (bad) fail(bad + ' root-absolute path(s) left');
const idx = readFileSync(join(OUT, 'index.html'), 'utf8');
if (!idx.includes(`<link rel="canonical" href="${ORIGIN}/">`)) fail('canonical not pointing at ' + ORIGIN);
if (idx.includes('workers.dev')) fail('old origin left');
if (!existsSync(join(OUT, '.nojekyll'))) fail('.nojekyll missing');
console.log(`DEPLOY BUILD OK -> ${OUT}/  (base ${BASE}, origin ${ORIGIN}). Next: node scripts/pages-verify-all.mjs, then push ${OUT} to gh-pages.`);
