// Fails the build if any page points at an asset that is not in dist.
// Every root-absolute src/href/srcset entry is resolved against dist/.
import fs from 'node:fs';
import path from 'node:path';

const DIST = 'dist';
const EXT = /\.(png|jpe?g|webp|avif|svg|gif|woff2?|ttf|css|js|json|webmanifest|ico|xml|txt|mp4)$/i;

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const pages = walk(DIST).filter((f) => f.endsWith('.html'));
const missing = new Map();
let checked = 0;

function check(ref, from) {
  if (!ref.startsWith('/')) return;
  const clean = ref.split('#')[0].split('?')[0];
  if (!clean) return;
  checked++;
  const target = path.join(DIST, decodeURIComponent(clean));
  const ok = fs.existsSync(target) && fs.statSync(target).isFile()
    ? true
    : fs.existsSync(path.join(target, 'index.html'));
  if (!ok) {
    if (!missing.has(clean)) missing.set(clean, []);
    missing.get(clean).push(from);
  }
}

for (const page of pages) {
  const html = fs.readFileSync(page, 'utf8');
  const rel = path.relative(DIST, page);
  for (const m of html.matchAll(/(?:src|href)="([^"]+)"/g)) check(m[1], rel);
  for (const m of html.matchAll(/srcset="([^"]+)"/g)) {
    for (const part of m[1].split(',')) {
      const u = part.trim().split(/\s+/)[0];
      if (EXT.test(u)) check(u, rel);
    }
  }
}

if (missing.size) {
  console.error(`\nAsset check FAILED: ${missing.size} missing reference(s) in ${pages.length} pages`);
  for (const [ref, from] of [...missing].slice(0, 40)) {
    console.error(`  ${ref}   <- ${from}`);
  }
  process.exit(1);
}
console.log(`Asset check passed: ${checked} references across ${pages.length} pages all resolve.`);
