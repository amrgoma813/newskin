// Print-scale seamless pattern generator for the NewSkin library.
// Each sub-group gets its own motif language and palette so designs read as
// different products, not variations of one wallpaper.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const OUT = 'public/img/designs';
mkdirSync(OUT, { recursive: true });

const C = {
  forest: '#0b2417', forestDeep: '#061a0f', green: '#1d5c3a', sage: '#8fa892',
  gold: '#c9a227', goldSoft: '#dcc06a', ivory: '#faf6ec', cream: '#f3e8d2',
  sand: '#e7d9bd', grey: '#8d8478', greylt: '#cfc7bb', ink: '#26251f',
  terra: '#b5643f', rose: '#c98d86', blush: '#eed8cd', navy: '#1b2b3f',
  mint: '#dcece1', butter: '#f7ecd2',
};

const rng = (seed) => () => {
  seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const rr = (r, a, b) => a + r() * (b - a);

// seamless helper: draw the motif at 9 offsets so tiles join without seams
const wrap9 = (body, T) => [-T, 0, T].flatMap((dx) => [-T, 0, T].map((dy) => `<g transform="translate(${dx},${dy})">${body}</g>`)).join('');

const svgDoc = (w, h, defs, rect) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs>${rect}</svg>`;

/* ---------- motifs ---------- */

// ornate ogee medallion, the damask / arabesque language
function medallion(cx, cy, s, fill, fill2) {
  return `<g transform="translate(${cx},${cy}) scale(${s / 100})">
    <path fill="${fill}" d="M0,-56 C26,-46 40,-20 31,4 C24,23 8,30 0,40 C-8,30 -24,23 -31,4 C-40,-20 -26,-46 0,-56 Z"/>
    <path fill="${fill2}" d="M0,-40 C15,-32 24,-16 19,2 C14,16 5,22 0,28 C-5,22 -14,16 -19,2 C-24,-16 -15,-32 0,-40 Z"/>
    <path fill="${fill}" d="M0,-22 C7,-16 9,-6 5,2 C2,8 0,12 0,15 C0,12 -2,8 -5,2 C-9,-6 -7,-16 0,-22 Z"/>
    <circle cx="0" cy="52" r="6" fill="${fill}"/>
    <path fill="${fill}" d="M-46,-8 C-34,-18 -20,-16 -13,-4 C-20,6 -34,8 -46,-8 Z"/>
    <path fill="${fill}" d="M46,-8 C34,-18 20,-16 13,-4 C20,6 34,8 46,-8 Z"/>
    <path fill="${fill}" d="M0,-70 C4,-62 4,-56 0,-50 C-4,-56 -4,-62 0,-70 Z"/>
  </g>`;
}

// eight-point star (two squares) for the geometric family
function star8(cx, cy, r, stroke, sw, fill = 'none') {
  const s = r * 0.7071;
  return `<g transform="translate(${cx},${cy})" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round">
    <rect x="${-s}" y="${-s}" width="${2 * s}" height="${2 * s}"/>
    <rect x="${-s}" y="${-s}" width="${2 * s}" height="${2 * s}" transform="rotate(45)"/>
  </g>`;
}

// five petal blossom
function blossom(cx, cy, r, petal, core) {
  const petals = Array.from({ length: 5 }, (_, i) => {
    const a = (i * 360) / 5;
    return `<ellipse cx="0" cy="${-r * 0.62}" rx="${r * 0.42}" ry="${r * 0.66}" fill="${petal}" transform="rotate(${a})"/>`;
  }).join('');
  return `<g transform="translate(${cx},${cy})">${petals}<circle r="${r * 0.26}" fill="${core}"/></g>`;
}

// leaf sprig
function sprig(cx, cy, s, rot, leaf, stem) {
  return `<g transform="translate(${cx},${cy}) rotate(${rot}) scale(${s / 100})" fill="${leaf}">
    <path d="M0,0 C0,-40 0,-80 0,-120" stroke="${stem}" stroke-width="4" fill="none"/>
    <ellipse cx="-16" cy="-34" rx="18" ry="9" transform="rotate(-28 -16 -34)"/>
    <ellipse cx="16" cy="-52" rx="18" ry="9" transform="rotate(28 16 -52)"/>
    <ellipse cx="-16" cy="-72" rx="16" ry="8" transform="rotate(-28 -16 -72)"/>
    <ellipse cx="14" cy="-92" rx="15" ry="8" transform="rotate(28 14 -92)"/>
    <circle cx="0" cy="-124" r="7"/>
  </g>`;
}

/* ---------- families ---------- */

function damask() {
  const T = 460;
  const body = wrap9(`
    ${medallion(T / 2, T / 2, 300, C.goldSoft, C.ivory)}
    ${medallion(0, 0, 190, C.sage, C.goldSoft)}
    ${medallion(T, 0, 190, C.sage, C.goldSoft)}
    ${medallion(0, T, 190, C.sage, C.goldSoft)}
    ${medallion(T, T, 190, C.sage, C.goldSoft)}
    <g fill="${C.gold}" opacity=".9">
      <circle cx="${T / 2}" cy="18" r="5"/><circle cx="${T / 2}" cy="${T - 18}" r="5"/>
      <circle cx="18" cy="${T / 2}" r="5"/><circle cx="${T - 18}" cy="${T / 2}" r="5"/>
    </g>`, T);
  const defs = `<pattern id="p" width="${T}" height="${T}" patternUnits="userSpaceOnUse">${body}</pattern>`;
  return svgDoc(2000, 2000, defs, `<rect width="2000" height="2000" fill="${C.forest}"/><rect width="2000" height="2000" fill="url(#p)"/>`);
}

function geometric() {
  const T = 520;
  const body = wrap9(`
    ${star8(0, 0, 150, C.gold, 11, C.ivory)}
    ${star8(T, 0, 150, C.gold, 11, C.ivory)}
    ${star8(0, T, 150, C.gold, 11, C.ivory)}
    ${star8(T, T, 150, C.gold, 11, C.ivory)}
    ${star8(T / 2, T / 2, 150, C.green, 11, C.ivory)}
    <circle cx="${T / 2}" cy="${T / 2}" r="26" fill="${C.gold}"/>
    <circle cx="0" cy="0" r="17" fill="${C.green}"/>
    <circle cx="${T}" cy="${T}" r="17" fill="${C.green}"/>`, T);
  const defs = `<pattern id="p" width="${T}" height="${T}" patternUnits="userSpaceOnUse">${body}</pattern>`;
  return svgDoc(2000, 2000, defs, `<rect width="2000" height="2000" fill="${C.ivory}"/><rect width="2000" height="2000" fill="url(#p)"/>`);
}

function marble(base, veins, seed) {
  const r = rng(seed);
  const lines = Array.from({ length: 9 }, (_, i) => {
    const y = 140 + i * 300 + rr(r, -60, 60);
    const amp = rr(r, 60, 160);
    return `<path d="M-200,${y} C ${400},${y - amp} ${900},${y + amp} 1500,${y - amp * 0.4} S 2000,${y + amp * 0.5} 2300,${y - 40}" fill="none" stroke="${veins[i % veins.length]}" stroke-width="${rr(r, 6, 20).toFixed(1)}" opacity="${rr(r, 0.55, 0.95).toFixed(2)}" stroke-linecap="round"/>`;
  }).join('');
  const defs = `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${base[0]}"/><stop offset=".55" stop-color="${base[1]}"/><stop offset="1" stop-color="${base[2]}"/></linearGradient>
  <filter id="warp" x="-20%" y="-20%" width="140%" height="140%">
    <feTurbulence type="fractalNoise" baseFrequency="0.004 0.011" numOctaves="5" seed="${seed}" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="90" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${seed + 3}"/><feColorMatrix type="saturate" values="0"/></filter>`;
  return svgDoc(2000, 2000, defs, `<rect width="2000" height="2000" fill="url(#g)"/><g filter="url(#warp)">${lines}</g><rect width="2000" height="2000" filter="url(#grain)" opacity=".05"/>`);
}

function vintage() {
  const T = 720;
  const r = rng(7);
  const dots = Array.from({ length: 20 }, () => {
    const x = rr(r, 0, T).toFixed(0), y = rr(r, 0, T).toFixed(0);
    return `<circle cx="${x}" cy="${y}" r="${rr(r, 2, 4).toFixed(1)}" fill="${C.cream}" opacity=".55"/>`;
  }).join('');
  const body = wrap9(`
    <g opacity=".85">
      ${[0, 90, 180, 270].map((a) => `<ellipse cx="0" cy="${-T * 0.17}" rx="${T * 0.055}" ry="${T * 0.14}" fill="${C.cream}" transform="rotate(${a})" opacity=".9"/>`).join('')}
      <circle r="${T * 0.045}" fill="${C.terra}"/>
    </g>
    <g fill="none" stroke="${C.cream}" stroke-width="5" opacity=".8">
      <path d="M-${T * 0.3},${T * 0.28} C-${T * 0.1},${T * 0.42} ${T * 0.1},${T * 0.14} ${T * 0.3},${T * 0.28}"/>
      <path d="M-${T * 0.3},${T * 0.34} C-${T * 0.1},${T * 0.48} ${T * 0.1},${T * 0.2} ${T * 0.3},${T * 0.34}"/>
    </g>
    ${dots}`, T);
  const defs = `<pattern id="p" width="${T}" height="${T}" patternUnits="userSpaceOnUse">${body}</pattern>
  <filter id="age"><feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" seed="11"/><feColorMatrix type="saturate" values="0"/></filter>`;
  return svgDoc(2000, 2000, defs, `<rect width="2000" height="2000" fill="${C.rose}"/><rect width="2000" height="2000" fill="url(#p)"/><rect width="2000" height="2000" filter="url(#age)" opacity=".07"/>`);
}

function terrazzo() {
  const r = rng(21);
  const chips = Array.from({ length: 300 }, () => {
    const x = rr(r, 0, 400).toFixed(0), y = rr(r, 0, 400).toFixed(0);
    const s = rr(r, 14, 44);
    const rot = rr(r, 0, 360).toFixed(0);
    const col = [C.green, C.gold, C.terra, C.grey, C.sage, C.ink][Math.floor(rr(r, 0, 6))];
    const pts = Array.from({ length: Math.floor(rr(r, 5, 7)) }, (_, i) => {
      const a = (i * 360) / 6 + rr(r, -20, 20);
      const rad = s * rr(r, 0.6, 1);
      return `${(Math.cos((a * Math.PI) / 180) * rad).toFixed(1)},${(Math.sin((a * Math.PI) / 180) * rad).toFixed(1)}`;
    }).join(' ');
    return `<polygon points="${pts}" fill="${col}" opacity="${rr(r, 0.65, 0.95).toFixed(2)}" transform="translate(${x},${y}) rotate(${rot})"/>`;
  }).join('');
  const T = 700;
  const body = wrap9(chips, T);
  const defs = `<pattern id="p" width="${T}" height="${T}" patternUnits="userSpaceOnUse">${body}</pattern>`;
  return svgDoc(2000, 2000, defs, `<rect width="2000" height="2000" fill="${C.cream}"/><rect width="2000" height="2000" fill="url(#p)"/>`);
}

function floralIvory() {
  const T = 780;
  const r = rng(5);
  const flowers = Array.from({ length: 6 }, (_, i) => {
    const x = ((i % 3) * (T / 3) + T / 6).toFixed(0);
    const y = (Math.floor(i / 3) * (T / 2) + T / 4).toFixed(0);
    return `${blossom(x, y, rr(r, 70, 96).toFixed(0), C.rose, C.gold)}`;
  }).join('');
  const buds = Array.from({ length: 14 }, () => `<circle cx="${rr(r, 0, T).toFixed(0)}" cy="${rr(r, 0, T).toFixed(0)}" r="${rr(r, 8, 16).toFixed(0)}" fill="${C.gold}" opacity=".75"/>`).join('');
  const body = wrap9(`${flowers}${buds}`, T);
  const defs = `<pattern id="p" width="${T}" height="${T}" patternUnits="userSpaceOnUse">${body}</pattern>`;
  return svgDoc(2000, 2000, defs, `<rect width="2000" height="2000" fill="${C.blush}"/><rect width="2000" height="2000" fill="url(#p)"/>`);
}

function floralGreen() {
  const T = 760;
  const r = rng(9);
  const sprigs = Array.from({ length: 6 }, (_, i) => {
    const x = ((i % 3) * (T / 3) + T / 6).toFixed(0);
    const y = (Math.floor(i / 3) * (T / 2) + T / 2).toFixed(0);
    return sprig(x, y, rr(r, 190, 260).toFixed(0), rr(r, -30, 30).toFixed(0), C.sage, C.mint);
  }).join('');
  const stars = Array.from({ length: 12 }, () => `<circle cx="${rr(r, 0, T).toFixed(0)}" cy="${rr(r, 0, T).toFixed(0)}" r="${rr(r, 5, 9).toFixed(1)}" fill="${C.goldSoft}" opacity=".8"/>`).join('');
  const body = wrap9(`${sprigs}${stars}`, T);
  const defs = `<pattern id="p" width="${T}" height="${T}" patternUnits="userSpaceOnUse">${body}</pattern>`;
  return svgDoc(2000, 2000, defs, `<rect width="2000" height="2000" fill="${C.navy}"/><rect width="2000" height="2000" fill="url(#p)"/>`);
}

function walnut() {
  const seed = 33;
  const defs = `<filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.0015 0.06" numOctaves="4" seed="${seed}" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="60" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3a22"/><stop offset=".5" stop-color="#7a4f2c"/><stop offset="1" stop-color="#4a2f1c"/></linearGradient>`;
  const r = rng(seed);
  const rings = Array.from({ length: 34 }, (_, i) => {
    const y = i * 80 + rr(r, -20, 20);
    return `<path d="M-100,${y} C 500,${y - rr(r, 10, 50)} 1200,${y + rr(r, 10, 50)} 2100,${y - 20}" fill="none" stroke="${i % 3 === 0 ? '#3a2415' : '#8a5c34'}" stroke-width="${rr(r, 5, 22).toFixed(1)}" opacity="${rr(r, 0.35, 0.75).toFixed(2)}"/>`;
  }).join('');
  return svgDoc(2000, 2000, defs, `<rect width="2000" height="2000" fill="url(#w)"/><g filter="url(#grain)">${rings}</g>`);
}

/* ---------- kitchen pieces (100x80 cm, landscape) ---------- */

function piece(kind) {
  const W = 2000, H = 1600;
  if (kind === 'terracotta') {
    const T = 400;
    const body = wrap9(`${medallion(T / 2, T / 2, 260, C.cream, C.butter)}${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a} ${T / 2} ${T / 2})"><ellipse cx="${T / 2}" cy="40" rx="26" ry="52" fill="${C.goldSoft}" opacity=".9"/></g>`).join('')}`, T);
    const defs = `<pattern id="p" width="${T}" height="${T}" patternUnits="userSpaceOnUse">${body}</pattern>`;
    return svgDoc(W, H, defs, `<rect width="${W}" height="${H}" fill="${C.terra}"/><rect width="${W}" height="${H}" fill="url(#p)"/>`);
  }
  if (kind === 'herbs') {
    const r = rng(41);
    const T = 760;
    const items = Array.from({ length: 5 }, (_, i) => sprig(((i % 3) * (T / 3) + T / 6).toFixed(0), (Math.floor(i / 3) * (T / 2) + T / 2).toFixed(0), rr(r, 230, 320).toFixed(0), rr(r, -25, 25).toFixed(0), C.sage, C.mint)).join('');
    const body = wrap9(items, T);
    const defs = `<pattern id="p" width="${T}" height="${T}" patternUnits="userSpaceOnUse">${body}</pattern>`;
    return svgDoc(W, H, defs, `<rect width="${W}" height="${H}" fill="${C.forest}"/><rect width="${W}" height="${H}" fill="url(#p)"/>`);
  }
  if (kind === 'goldgeo') {
    const T = 480;
    const body = wrap9(`${star8(0, 0, 135, C.gold, 13)}${star8(T, 0, 135, C.gold, 13)}${star8(0, T, 135, C.gold, 13)}${star8(T, T, 135, C.gold, 13)}${star8(T / 2, T / 2, 135, C.goldSoft, 13)}`, T);
    const defs = `<pattern id="p" width="${T}" height="${T}" patternUnits="userSpaceOnUse">${body}</pattern>`;
    return svgDoc(W, H, defs, `<rect width="${W}" height="${H}" fill="${C.forestDeep}"/><rect width="${W}" height="${H}" fill="url(#p)"/>`);
  }
  if (kind === 'marblewarm') {
    const r = rng(77);
    const lines = Array.from({ length: 6 }, (_, i) => {
      const y = 120 + i * 260;
      return `<path d="M-200,${y} C 400,${y - rr(r, 40, 120)} 900,${y + rr(r, 40, 120)} 1500,${y - 60} S 2000,${y + 80} 2300,${y}" fill="none" stroke="${['#b08d5f', '#8d8478', '#c9a227'][i % 3]}" stroke-width="${rr(r, 3, 9).toFixed(1)}" opacity="${rr(r, 0.4, 0.8).toFixed(2)}"/>`;
    }).join('');
    const defs = `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6efe0"/><stop offset=".6" stop-color="#e9dcc4"/><stop offset="1" stop-color="#dccbb0"/></linearGradient>
      <filter id="warp" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.005 0.012" numOctaves="4" seed="77" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="80" xChannelSelector="R" yChannelSelector="G"/></filter>`;
    return svgDoc(W, H, defs, `<rect width="${W}" height="${H}" fill="url(#g)"/><g filter="url(#warp)">${lines}</g>`);
  }
  // charcoal terrazzo
  const r = rng(99);
  const chips = Array.from({ length: 240 }, () => {
    const s = rr(r, 16, 44);
    const pts = Array.from({ length: 6 }, (_, i) => {
      const a = (i * 60) + rr(r, -18, 18);
      return `${(Math.cos((a * Math.PI) / 180) * s).toFixed(1)},${(Math.sin((a * Math.PI) / 180) * s).toFixed(1)}`;
    }).join(' ');
    return `<polygon points="${pts}" fill="${[C.ivory, C.goldSoft, C.sage, C.greylt][Math.floor(rr(r, 0, 4))]}" opacity="${rr(r, 0.6, 0.95).toFixed(2)}" transform="translate(${rr(r, 0, 2000).toFixed(0)},${rr(r, 0, 1600).toFixed(0)}) rotate(${rr(r, 0, 360).toFixed(0)})"/>`;
  }).join('');
  return svgDoc(W, H, '', `<rect width="${W}" height="${H}" fill="${C.charcoal}"/>${chips}`);
}

const jobs = [
  ['arabesque', damask()],
  ['gold-geo', geometric()],
  ['marble-cream', marble(['#fbf6ea', '#efe6d3', '#e2d4b9'], ['#b9a98d', '#9c8f79', '#cbb694'], 3)],
  ['marble-green', marble(['#0f3a28', '#17553a', '#0b2a1d'], ['#eaf3e8', '#cfe3d4', '#f7fbf6'], 13)],
  ['vintage-rose', vintage()],
  ['terrazzo', terrazzo()],
  ['floral-ivory', floralIvory()],
  ['floral-green', floralGreen()],
  ['wood-walnut', walnut()],
  ['kit-stove-arabesque', piece('terracotta')],
  ['kit-stove-herbs', piece('herbs')],
  ['kit-sink-geo', piece('goldgeo')],
  ['kit-sink-marble', piece('marblewarm')],
  ['kit-sink-terrazzo', piece('charcoal')],
];

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const [name, doc] of jobs) {
  const isPiece = name.startsWith('kit-');
  const w = isPiece ? 2000 : 2000, h = isPiece ? 1600 : 2000;
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<html><body style="margin:0;padding:0">${doc}</body></html>`);
  await page.waitForTimeout(120);
  await page.screenshot({ path: `/tmp/pat-${name}.png` });
  console.log('rendered', name);
}
await browser.close();
