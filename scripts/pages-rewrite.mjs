// Rewrite the built site so it works under a GitHub Pages project subpath.
// Usage: node scripts/pages-rewrite.mjs <srcDir> <outDir> <base> <origin>
import { readdirSync, readFileSync, writeFileSync, mkdirSync, statSync, copyFileSync } from 'node:fs';
import { join, extname } from 'node:path';

const [, , srcDir = 'dist', outDir = 'dist-pages', base = '/newskin', origin = 'https://amrgoma813.github.io/newskin'] = process.argv;
const OLD_ORIGIN = 'https://newskin.chemical-surf.workers.dev';
const B = base.replace(/\/$/, '');
const TEXT_EXT = new Set(['.html', '.css', '.js', '.webmanifest', '.json', '.xml', '.txt', '.svg']);
const counts = { files: 0, quotedPaths: 0, srcsetUrls: 0, origin: 0 };

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

// 1. any /-rooted path directly after a quote, backtick or paren (never one already under the base)
const BESC = (B + '/').slice(1).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const GENERIC = new RegExp('(["\'' + '`' + '(])\\/(?!' + BESC + ')(?![/*])', 'g');
// 2. srcset continuation entries: "/a 1x, /b 2x"
const SRCSET = /(srcset=)(["'])([^"']*)\2/g;

for (const file of walk(srcDir)) {
  const rel = file.slice(srcDir.length);
  const dest = join(outDir, rel);
  mkdirSync(join(dest, '..'), { recursive: true });
  const ext = extname(file).toLowerCase();
  // pagefind ships its own relative-path loader and index; rewriting it would corrupt it
  if (!TEXT_EXT.has(ext) || rel.startsWith('/pagefind/')) { copyFileSync(file, dest); continue; }
  const before = readFileSync(file, 'utf8');
  let text = before;

  text = text.replace(SRCSET, (m, attr, q, value) => {
    const urls = value.split(',').map((part) => {
      const t = part.trim();
      if (!t.startsWith('/') || t.startsWith('//') || t.startsWith(B + '/')) return t;
      counts.srcsetUrls++;
      return B + t;
    });
    return attr + q + urls.join(', ') + q;
  });

  text = text.replace(GENERIC, (m, q) => { counts.quotedPaths++; return q + B + '/'; });

  const o = (text.match(new RegExp(OLD_ORIGIN.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
  if (o) { text = text.split(OLD_ORIGIN).join(origin); counts.origin += o; }

  if (text !== before) { writeFileSync(dest, text); counts.files++; }
  else copyFileSync(file, dest);
}
writeFileSync(join(outDir, '.nojekyll'), '');
console.log(JSON.stringify({ base: B, origin, ...counts }, null, 0));
