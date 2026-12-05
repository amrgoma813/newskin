// Rich, large-scale pattern set for the NewSkin library.
// Reference: Amr's mockup strip (big white flowers, gold geometric lines,
// gold-veined marble, tropical leaves, beige peonies, gold damask on green).
// Built as vector art with gradients + soft shadows so it carries depth the
// earlier flat tiles did not.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const OUT = 'public/img/designs';
mkdirSync(OUT, { recursive: true });

const C = {
  forest: '#0b2417', forestDeep: '#061a0f', forestMid: '#123a26',
  green: '#1d5c3a', sage: '#7f9c85',
  gold: '#c9a227', goldLt: '#ecd79a', goldDk: '#8f6f1e',
  ivory: '#faf6ec', cream: '#f2e7d3', sand: '#e8d9bd', beige: '#e4d3b4',
  grey: '#8d8478', ink: '#22211c', terra: '#b5643f',
};

const rng = (seed) => () => {
  seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const rr = (r, a, b) => a + r() * (b - a);

function shade(hex, pct) {
  const n = parseInt(hex.slice(1), 16);
  const cl = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const r = cl(((n >> 16) & 255) * (1 + pct / 100));
  const g = cl(((n >> 8) & 255) * (1 + pct / 100));
  const b = cl((n & 255) * (1 + pct / 100));
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

const doc = (w, h, defs, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs>${body}</svg>`;

const shadow = (id, blur = 14, dy = 8, op = 0.22) =>
  `<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="${dy}" stdDeviation="${blur}" flood-color="#000" flood-opacity="${op}"/></filter>`;

/* ---------------- big flower (peony / gardenia) ---------------- */

function flower(cx, cy, R, o) {
  const { outer, inner, core, rings = 4, petals = 12, seed = 1, rot0 = 0 } = o;
  const r = rng(seed);
  let defs = '', body = '';
  defs += `<filter id="psh${seed}" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="${(R * 0.014).toFixed(1)}" stdDeviation="${(R * 0.016).toFixed(1)}" flood-color="#3a2f1c" flood-opacity=".3"/></filter>`;
  for (let i = 0; i < rings; i++) {
    const t = i / Math.max(1, rings - 1);
    const len = R * (1 - 0.46 * t);
    const wid = len * (0.58 - 0.1 * t);
    const n = Math.max(6, Math.round(petals + i * 1.5));
    const rot = rot0 + i * (180 / n);
    const gid = `pf${seed}_${i}`;
    defs += `<radialGradient id="${gid}" cx="50%" cy="96%" r="100%">
      <stop offset="0" stop-color="${shade(inner, -7)}"/>
      <stop offset="0.5" stop-color="${inner}"/>
      <stop offset="1" stop-color="${outer}"/></radialGradient>`;
    let ring = '';
    for (let p = 0; p < n; p++) {
      const a = rot + (p * 360) / n;
      const wob = rr(r, 0.96, 1.05);
      ring += `<g transform="rotate(${a.toFixed(1)}) scale(${wob.toFixed(3)})">
        <path d="M0,0 C ${-wid},${-len * 0.26} ${-wid * 0.92},${-len * 0.72} ${-wid * 0.34},${-len * 0.95}
                 C ${-wid * 0.12},${-len * 1.02} ${-wid * 0.06},${-len * 0.94} 0,${-len * 0.9}
                 C ${wid * 0.06},${-len * 0.94} ${wid * 0.12},${-len * 1.02} ${wid * 0.34},${-len * 0.95}
                 C ${wid * 0.92},${-len * 0.72} ${wid},${-len * 0.26} 0,0 Z"
              fill="url(#${gid})" stroke="${shade(outer, -16)}" stroke-opacity=".22" stroke-width="${(len * 0.012).toFixed(1)}"/></g>`;
    }
    body += `<g filter="url(#psh${seed})">${ring}</g>`;
  }
  let stam = '';
  for (let i = 0; i < 40; i++) {
    const a = rr(r, 0, Math.PI * 2), d = rr(r, R * 0.05, R * 0.22);
    const x = Math.cos(a) * d, y = Math.sin(a) * d;
    stam += `<path d="M0,0 L${x.toFixed(1)},${y.toFixed(1)}" stroke="${shade(core, -12)}" stroke-width="${(R * 0.005).toFixed(1)}" opacity=".75"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr(r, R * 0.008, R * 0.019).toFixed(1)}" fill="${core}"/>`;
  }
  return { defs, body: `<g transform="translate(${cx},${cy})">${body}<g>${stam}</g></g>` };
}

function peony(bg1, bg2, outer, inner, core, seed, big = 0.46) {
  const W = 2400;
  const f1 = flower(W * 0.5, W * 0.52, W * big, { outer, inner, core, seed, petals: 11 });
  const f2 = flower(W * 0.03, W * 0.03, W * 0.2, { outer, inner, core, seed: seed + 1, petals: 8, rot0: 22 });
  const f3 = flower(W * 0.97, W * 0.97, W * 0.22, { outer, inner, core, seed: seed + 2, petals: 8, rot0: 40 });
  const f4 = flower(W * 0.97, W * 0.03, W * 0.16, { outer, inner, core, seed: seed + 3, petals: 7 });
  const f5 = flower(W * 0.03, W * 0.97, W * 0.16, { outer, inner, core, seed: seed + 4, petals: 7 });
  // a few leaves behind the main bloom
  const leaf = (x, y, s, rot, fill) =>
    `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" opacity=".95"><path d="M0,0 C -90,-40 -120,-150 0,-230 C 120,-150 90,-40 0,0 Z" fill="${fill}"/><path d="M0,-10 L0,-210" stroke="${shade(fill, 14)}" stroke-width="5" fill="none"/></g>`;
  const defs = f1.defs + f2.defs + f3.defs + f4.defs + f5.defs +
    shadow('soft', 18, 10, 0.2) +
    `<linearGradient id="bg" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></linearGradient>
     <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="${seed + 9}"/><feColorMatrix type="saturate" values="0"/></filter>`;
  const body = `<rect width="${W}" height="${W}" fill="url(#bg)"/>
    ${leaf(W * 0.5, W * 0.62, W * 0.0016, -18, '#3f6b4b')}
    ${leaf(W * 0.5, W * 0.62, W * 0.0016, 22, '#355c41')}
    ${f2.body}${f3.body}${f4.body}${f5.body}${f1.body}
    <rect width="${W}" height="${W}" filter="url(#grain)" opacity=".045"/>`;
  return doc(W, W, defs, body);
}

/* ---------------- tropical fronds ---------------- */

function frond(cx, cy, len, rot, dark, light, seed) {
  const r = rng(seed);
  const leaflets = [];
  const n = 16;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const y = -len * (0.06 + 0.94 * t);
    const L = len * (0.36 * Math.sin(Math.PI * (0.1 + 0.9 * t)) + 0.05);
    const w = L * 0.26;
    const dir = i % 2 ? 1 : -1;
    const tipx = dir * L, tipy = y - L * 0.42;
    leaflets.push(`<path d="M0,${y.toFixed(0)} C ${(dir * L * 0.35).toFixed(0)},${(y - w * 0.7).toFixed(0)} ${(dir * L * 0.78).toFixed(0)},${(y - w * 0.5).toFixed(0)} ${tipx.toFixed(0)},${tipy.toFixed(0)} C ${(dir * L * 0.7).toFixed(0)},${(y + w * 0.5).toFixed(0)} ${(dir * L * 0.3).toFixed(0)},${(y + w * 0.8).toFixed(0)} 0,${y.toFixed(0)} Z" fill="url(#lf${seed})"/>
      <path d="M0,${y.toFixed(0)} Q ${(dir * L * 0.45).toFixed(0)},${(y - w * 0.1).toFixed(0)} ${tipx.toFixed(0)},${tipy.toFixed(0)}" stroke="${light}" stroke-width="${(len * 0.0035).toFixed(1)}" fill="none" opacity=".5"/>`);
  }
  return `<g transform="translate(${cx},${cy}) rotate(${rot})">
    <path d="M0,0 L0,${-len.toFixed(0)}" stroke="${light}" stroke-width="${Math.max(5, len * 0.013).toFixed(1)}" fill="none" opacity=".8"/>
    ${leaflets.join('')}
  </g>`;
}

function tropical() {
  const W = 2400;
  const defs = `<linearGradient id="lf1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2c6b45"/><stop offset="1" stop-color="#123a26"/></linearGradient>
  <linearGradient id="lf2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3f8256"/><stop offset="1" stop-color="#1a4a30"/></linearGradient>
  <linearGradient id="lf3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d5c3a"/><stop offset="1" stop-color="#0b2417"/></linearGradient>
  <linearGradient id="bg" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#0e2e1e"/><stop offset="1" stop-color="#071c11"/></linearGradient>
  ${shadow('soft', 22, 12, 0.3)}
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="5"/><feColorMatrix type="saturate" values="0"/></filter>`;
  const body = `<rect width="${W}" height="${W}" fill="url(#bg)"/>
  <g filter="url(#soft)">
    ${frond(W * 0.2, W * 1.02, W * 0.86, -22, '#0b2417', '#3f8256', 1)}
    ${frond(W * 0.62, W * 1.06, W * 0.98, 14, '#0b2417', '#2c6b45', 2)}
    ${frond(W * 1.02, W * 0.92, W * 0.8, 44, '#0b2417', '#1d5c3a', 3)}
    ${frond(W * 0.04, W * 0.62, W * 0.62, -52, '#0b2417', '#2c6b45', 2)}
    ${frond(W * 0.94, W * 0.5, W * 0.56, 68, '#0b2417', '#3f8256', 1)}
    ${frond(W * 0.38, W * 1.04, W * 0.72, -4, '#0b2417', '#1d5c3a', 3)}
    ${frond(W * 0.84, W * 1.02, W * 0.66, 30, '#0b2417', '#2c6b45', 2)}
  </g>
  <rect width="${W}" height="${W}" filter="url(#grain)" opacity=".05"/>`;
  return doc(W, W, defs, body);
}

/* ---------------- gold damask on forest ---------------- */

function curl(x, y, s, rot, stroke, w) {
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round">
    <path d="M0,0 C 40,-30 96,-18 104,26 C 110,62 74,84 46,66 C 24,52 30,20 58,18 C 78,17 88,34 80,46"/>
    <path d="M0,0 C -40,-30 -96,-18 -104,26 C -110,62 -74,84 -46,66 C -24,52 -30,20 -58,18 C -78,17 -88,34 -80,46"/>
  </g>`;
}

function goldDamask() {
  const W = 2400;
  const T = 900;
  const med = (cx, cy, s, gid, op = 1) => `<g transform="translate(${cx},${cy}) scale(${s / 100})" opacity="${op}">
    <path fill="url(#${gid})" stroke="${C.goldLt}" stroke-width="2.2" stroke-opacity=".55" d="M0,-96 C44,-80 68,-34 53,6 C41,39 14,52 0,68 C-14,52 -41,39 -53,6 C-68,-34 -44,-80 0,-96 Z"/>
    <path fill="none" stroke="${C.goldDk}" stroke-width="3" opacity=".8" d="M0,-74 C32,-60 50,-26 39,2 C30,27 10,38 0,50 C-10,38 -30,27 -39,2 C-50,-26 -32,-60 0,-74 Z"/>
    <path fill="${C.goldLt}" opacity=".5" d="M0,-48 C15,-39 22,-20 17,0 C13,15 4,21 0,28 C-4,21 -13,15 -17,0 C-22,-20 -15,-39 0,-48 Z"/>
    <circle cx="0" cy="80" r="8" fill="url(#${gid})"/>
    <path fill="url(#${gid})" d="M-72,-12 C-52,-30 -28,-26 -16,-3 C-28,11 -52,14 -72,-12 Z"/>
    <path fill="url(#${gid})" d="M72,-12 C52,-30 28,-26 16,-3 C28,11 52,14 72,-12 Z"/>
    <path fill="none" stroke="${C.goldLt}" stroke-width="2.4" opacity=".7" d="M0,-60 C-14,-40 -14,-16 0,4 C14,-16 14,-40 0,-60 Z"/>
  </g>`;
  const motif = () => `
    ${med(T * 0.5, T * 0.5, 400, 'gd')}
    ${med(T * 0.5, T * 0.5, 250, 'gd2', 0.85)}
    ${curl(T * 0.5, T * 0.5, 1.05, 0, C.gold, 3.4)}
    ${med(0, 0, 210, 'gd2')}${med(T, 0, 210, 'gd2')}${med(0, T, 210, 'gd2')}${med(T, T, 210, 'gd2')}
    ${med(T * 0.5, 0, 150, 'gd2', 0.9)}${med(T * 0.5, T, 150, 'gd2', 0.9)}
    ${curl(0, 0, 0.55, 45, C.goldDk, 3)}${curl(T, 0, 0.55, 45, C.goldDk, 3)}
    ${curl(0, T, 0.55, 45, C.goldDk, 3)}${curl(T, T, 0.55, 45, C.goldDk, 3)}
    ${[[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]].map(([x, y]) => `<circle cx="${T * x}" cy="${T * y}" r="7" fill="${C.goldLt}" opacity=".85"/>`).join('')}
    ${[[0.5, 0.28], [0.5, 0.72], [0.28, 0.5], [0.72, 0.5]].map(([x, y]) => `<path d="M${T * x},${T * y - 16} l10,16 l-10,16 l-10,-16 Z" fill="${C.gold}" opacity=".9"/>`).join('')}
  `;
  const defs = `<linearGradient id="gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.goldLt}"/><stop offset=".5" stop-color="${C.gold}"/><stop offset="1" stop-color="${C.goldDk}"/></linearGradient>
  <linearGradient id="gd2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.gold}"/><stop offset="1" stop-color="${C.goldDk}"/></linearGradient>
  <linearGradient id="bg" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#123a26"/><stop offset="1" stop-color="#061a0f"/></linearGradient>
  <pattern id="p" width="${T}" height="${T}" patternUnits="userSpaceOnUse">${motif()}</pattern>
  <filter id="soft"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#000" flood-opacity=".4"/></filter>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="3"/><feColorMatrix type="saturate" values="0"/></filter>`;
  return doc(W, W, defs, `<rect width="${W}" height="${W}" fill="url(#bg)"/><g filter="url(#soft)"><rect width="${W}" height="${W}" fill="url(#p)"/></g><rect width="${W}" height="${W}" filter="url(#grain)" opacity=".05"/>`);
}

/* ---------------- gold line lattice on green ---------------- */

function goldLattice() {
  const W = 2400;
  const T = 600;
  const star = (x, y, r) => `<g transform="translate(${x},${y})" stroke="url(#gl)" stroke-width="7" fill="none" stroke-linejoin="round">
    <rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}"/>
    <rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" transform="rotate(45)"/>
    <circle r="${r * 0.22}" fill="url(#gl)" stroke="none"/>
  </g>`;
  const tile = `<g>
    <path d="M0,0 L${T / 2},${-T / 2} L${T},0 L${T / 2},${T / 2} Z" fill="none" stroke="url(#gl)" stroke-width="5"/>
    <path d="M0,${T} L${T / 2},${T / 2} L${T},${T}" fill="none" stroke="url(#gl)" stroke-width="5"/>
    ${star(0, 0, 120)}${star(T, 0, 120)}${star(0, T, 120)}${star(T, T, 120)}
    ${star(T / 2, T / 2, 96)}
  </g>`;
  const defs = `<linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.goldLt}"/><stop offset=".55" stop-color="${C.gold}"/><stop offset="1" stop-color="${C.goldDk}"/></linearGradient>
  <linearGradient id="bg" x1="0" y1="0" x2="0.5" y2="1"><stop offset="0" stop-color="#14432c"/><stop offset="1" stop-color="#082014"/></linearGradient>
  <pattern id="p" width="${T}" height="${T}" patternUnits="userSpaceOnUse">${tile}</pattern>
  <filter id="soft"><feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="#000" flood-opacity=".35"/></filter>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="8"/><feColorMatrix type="saturate" values="0"/></filter>`;
  return doc(W, W, defs, `<rect width="${W}" height="${W}" fill="url(#bg)"/><g filter="url(#soft)"><rect width="${W}" height="${W}" fill="url(#p)"/></g><rect width="${W}" height="${W}" filter="url(#grain)" opacity=".05"/>`);
}

/* ---------------- marble with gold veins ---------------- */

function marbleGold(base, stone, gold, seed) {
  const W = 2400;
  const r = rng(seed);
  const walk = (n, width, color, op) => {
    let out = '';
    for (let i = 0; i < n; i++) {
      let x = rr(r, -W * 0.2, W * 1.1), y = rr(r, -W * 0.1, W * 1.1);
      let ang = rr(r, 0, Math.PI * 2);
      const steps = 9;
      let d = `M${x.toFixed(0)},${y.toFixed(0)}`;
      for (let k = 0; k < steps; k++) {
        const seg = (W / steps) * rr(r, 0.6, 1.25);
        const cx1 = x + Math.cos(ang + rr(r, -0.7, 0.7)) * seg * 0.5;
        const cy1 = y + Math.sin(ang + rr(r, -0.7, 0.7)) * seg * 0.5;
        x += Math.cos(ang) * seg;
        y += Math.sin(ang) * seg;
        ang += rr(r, -0.55, 0.55);
        d += ` Q ${cx1.toFixed(0)},${cy1.toFixed(0)} ${x.toFixed(0)},${y.toFixed(0)}`;
      }
      out += `<path d="${d}" fill="none" stroke="${color}" stroke-width="${(width * rr(r, 0.5, 1.5)).toFixed(1)}" opacity="${op}" stroke-linecap="round"/>`;
    }
    return out;
  };
  const broad = walk(6, 26, stone[0], 0.45) + walk(9, 12, stone[1], 0.5) + walk(14, 5, stone[2], 0.5);
  const golds = walk(10, 7, 'url(#gv)', 0.85) + walk(16, 3, 'url(#gv)', 0.6);
  const defs = `<linearGradient id="bg" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="${base[0]}"/><stop offset=".5" stop-color="${base[1]}"/><stop offset="1" stop-color="${base[2]}"/></linearGradient>
  <linearGradient id="gv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${gold[0]}"/><stop offset=".5" stop-color="${gold[1]}"/><stop offset="1" stop-color="${gold[2]}"/></linearGradient>
  <filter id="warp" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.014" numOctaves="4" seed="${seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="46" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="glow"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${seed + 4}"/><feColorMatrix type="saturate" values="0"/></filter>`;
  const body = `<rect width="${W}" height="${W}" fill="url(#bg)"/>
    <g filter="url(#warp)">${broad}</g>
    <g filter="url(#warp)" opacity=".5"><g filter="url(#glow)">${golds}</g></g>
    <g filter="url(#warp)">${golds}</g>
    <rect width="${W}" height="${W}" filter="url(#grain)" opacity=".035"/>`;
  return doc(W, W, defs, body);
}


/* ---------------- terrazzo + walnut, rich pass ---------------- */

function terrazzoRich() {
  const W = 2400;
  const r = rng(61);
  const cols = ['#1d5c3a', '#2f6f4c', '#c9a227', '#d9c48b', '#b5643f', '#8d8478', '#e8d9bd', '#123a26'];
  let defs = `<linearGradient id="bg" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#fbf5e6"/><stop offset="1" stop-color="#efe3c9"/></linearGradient>
    <filter id="soft"><feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="#5b4a2c" flood-opacity=".28"/></filter>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4"/><feColorMatrix type="saturate" values="0"/></filter>`;
  let chips = '';
  for (let i = 0; i < 78; i++) {
    const cx = rr(r, 0, W), cy = rr(r, 0, W);
    const size = rr(r, 26, 92);
    const sides = Math.floor(rr(r, 5, 8));
    const pts = Array.from({ length: sides }, (_, k) => {
      const a = (k * 360) / sides + rr(r, -12, 12);
      const rad = size * rr(r, 0.62, 1);
      return `${(Math.cos((a * Math.PI) / 180) * rad).toFixed(1)},${(Math.sin((a * Math.PI) / 180) * rad).toFixed(1)}`;
    }).join(' ');
    const col = cols[Math.floor(rr(r, 0, cols.length))];
    const gid = `tz${i}`;
    defs += `<radialGradient id="${gid}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${shade(col, 18)}"/><stop offset="1" stop-color="${shade(col, -14)}"/></radialGradient>`;
    chips += `<polygon points="${pts}" fill="url(#${gid})" transform="translate(${cx.toFixed(0)},${cy.toFixed(0)}) rotate(${rr(r, 0, 360).toFixed(0)})" filter="url(#soft)"/>`;
  }
  const specks = Array.from({ length: 420 }, () => `<circle cx="${rr(r, 0, W).toFixed(0)}" cy="${rr(r, 0, W).toFixed(0)}" r="${rr(r, 1.5, 5).toFixed(1)}" fill="${shade(cols[Math.floor(rr(r, 0, cols.length))], -10)}" opacity="${rr(r, 0.25, 0.6).toFixed(2)}"/>`).join('');
  return doc(W, W, defs, `<rect width="${W}" height="${W}" fill="url(#bg)"/>${chips}${specks}<rect width="${W}" height="${W}" filter="url(#grain)" opacity=".04"/>`);
}

function walnutRich() {
  const W = 2400;
  const r = rng(37);
  let defs = `<linearGradient id="bg" x1="0" y1="0" x2="0.15" y2="1"><stop offset="0" stop-color="#6b4327"/><stop offset=".35" stop-color="#8a5a33"/><stop offset=".7" stop-color="#5f3a22"/><stop offset="1" stop-color="#402614"/></linearGradient>
    <filter id="warp" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.0018 0.02" numOctaves="4" seed="37" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="55" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="8"/><feColorMatrix type="saturate" values="0"/></filter>`;
  let lines = '';
  for (let i = 0; i < 42; i++) {
    const y = (i / 42) * W + rr(r, -30, 30);
    const amp = rr(r, 20, 90);
    const col = i % 4 === 0 ? '#38200f' : i % 3 === 0 ? '#a3723f' : '#7a4c29';
    lines += `<path d="M-200,${y.toFixed(0)} C ${W * 0.3},${(y - amp).toFixed(0)} ${W * 0.6},${(y + amp).toFixed(0)} ${W + 200},${(y - amp * 0.4).toFixed(0)}" fill="none" stroke="${col}" stroke-width="${rr(r, 3, 16).toFixed(1)}" opacity="${rr(r, 0.22, 0.6).toFixed(2)}"/>`;
  }
  const knots = [[W * 0.3, W * 0.34, 1], [W * 0.74, W * 0.72, 0.8]].map(([x, y, k]) =>
    `<g transform="translate(${x},${y}) scale(${k})">${[1, 0.82, 0.64, 0.46, 0.3, 0.16].map((f, i) => `<ellipse rx="${150 * f}" ry="${78 * f}" fill="none" stroke="${i % 2 ? '#3d2411' : '#9a6a3a'}" stroke-width="${(7 * f + 2).toFixed(1)}" opacity=".7"/>`).join('')}</g>`).join('');
  return doc(W, W, defs, `<rect width="${W}" height="${W}" fill="url(#bg)"/><g filter="url(#warp)">${lines}${knots}</g><rect width="${W}" height="${W}" filter="url(#grain)" opacity=".05"/>`);
}

/* ---------------- jobs ---------------- */

const jobs = [
  ['peony-white', () => peony('#fdfaf1', '#efe2c8', '#e6d8ba', '#fffdf7', C.gold, 3, 0.47)],
  ['peony-beige', () => peony('#f6ecd8', '#e2cfae', '#d3bd96', '#f9efd8', C.goldDk, 12, 0.47)],
  ['tropical', tropical],
  ['gold-damask', goldDamask],
  ['gold-lattice', goldLattice],
  ['marble-gold-cream', () => marbleGold(['#fdf8ec', '#f0e6d1', '#e3d4b6'], ['#b6a98f', '#9a8e78', '#c9b895'], [C.goldLt, C.gold, C.goldDk], 5)],
  ['marble-gold-green', () => marbleGold(['#12472f', '#0d3522', '#082318'], ['#cfe3d4', '#a9c7b3', '#eaf3e8'], [C.goldLt, C.gold, C.goldDk], 17)],
  ['terrazzo-rich', terrazzoRich],
  ['walnut-rich', walnutRich],
  ['marble-terracotta', () => marbleGold(['#f7e8d8', '#e9cdb3', '#dab393'], ['#b4643f', '#8d4a2c', '#e2a882'], ['#d9a441', '#b8842c', '#f0d39a'], 23)],
  ['peony-blush', () => peony('#fdf4f2', '#f7e0dd', '#eec9c4', '#fbeae7', C.gold, 41, 0.47)],
];

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
await page.setViewportSize({ width: 2400, height: 2400 });
for (const [name, fn] of jobs) {
  await page.setContent(`<html><body style="margin:0;padding:0">${fn()}</body></html>`);
  await page.waitForTimeout(160);
  await page.screenshot({ path: `/tmp/rich-${name}.png` });
  console.log('rendered', name);
}
await browser.close();
