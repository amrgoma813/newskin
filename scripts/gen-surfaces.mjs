import { writeFileSync, mkdirSync } from 'node:fs';

const OUT = 'public/designs';
mkdirSync(OUT, { recursive: true });
const W = 1200, H = 900;
const rng = (seed) => () => {
  seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const r = (rand, a, b) => a + rand() * (b - a);
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice">${body}</svg>`;

function veinPath(rand, y0, amp, steps = 7, x0 = -120, x1 = W + 120) {
  const pts = [];
  for (let s = 0; s <= steps; s++) {
    const x = x0 + (x1 - x0) * (s / steps);
    const y = y0 + Math.sin((s / steps) * Math.PI * r(rand, 0.8, 2.4) + r(rand, 0, 6.28)) * amp + r(rand, -14, 14);
    pts.push([x, y]);
  }
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let s = 1; s < pts.length; s++) {
    const [x0p, y0p] = pts[s - 1], [x1p, y1p] = pts[s];
    d += ` C ${(x0p + (x1p - x0p) * 0.35).toFixed(1)} ${(y0p + r(rand, -45, 45)).toFixed(1)}, ${(x0p + (x1p - x0p) * 0.65).toFixed(1)} ${(y1p + r(rand, -45, 45)).toFixed(1)}, ${x1p.toFixed(1)} ${y1p.toFixed(1)}`;
  }
  return d;
}

function marble(seed, opts) {
  const { base, cloud, vein, veinLight, seedNum } = opts;
  const rand = rng(seed);
  const p = [];
  p.push(`<defs>
    <linearGradient id="mb" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${base[0]}"/><stop offset="0.5" stop-color="${base[1]}"/><stop offset="1" stop-color="${base[2]}"/>
    </linearGradient>
    <filter id="warp" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.006 0.013" numOctaves="4" seed="${seedNum}" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="70" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="warp2" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="3" seed="${seedNum + 3}" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="blurL"><feGaussianBlur stdDeviation="26"/></filter>
  </defs>`);
  p.push(`<rect width="${W}" height="${H}" fill="url(#mb)"/>`);
  for (let i = 0; i < 7; i++) {
    p.push(`<ellipse cx="${r(rand, 0, W)}" cy="${r(rand, 0, H)}" rx="${r(rand, 120, 340)}" ry="${r(rand, 60, 180)}" fill="${cloud}" opacity="${r(rand, 0.12, 0.34)}" filter="url(#blurL)"/>`);
  }
  for (let i = 0; i < 6; i++) {
    const y0 = r(rand, 0, H);
    const d = veinPath(rand, y0, r(rand, 55, 130));
    p.push(`<path d="${d}" stroke="${vein}" stroke-width="${r(rand, 2.6, 6.5)}" fill="none" opacity="${r(rand, 0.35, 0.62)}" filter="url(#warp)" stroke-linecap="round"/>`);
    p.push(`<path d="${d}" stroke="${veinLight}" stroke-width="1.1" fill="none" opacity="0.5" filter="url(#warp)"/>`);
    for (let b = 0; b < 3; b++) {
      const bx = r(rand, W * 0.15, W * 0.85), by = y0 + r(rand, -60, 60);
      p.push(`<path d="M ${bx} ${by} q ${r(rand, -90, 90)} ${r(rand, -70, 70)} ${r(rand, -160, 160)} ${r(rand, -90, 90)}" stroke="${vein}" stroke-width="${r(rand, 0.8, 2.2)}" fill="none" opacity="${r(rand, 0.25, 0.5)}" filter="url(#warp2)"/>`);
    }
  }
  for (let i = 0; i < 22; i++) {
    const y0 = r(rand, 0, H);
    p.push(`<path d="${veinPath(rand, y0, r(rand, 10, 40), 5)}" stroke="${vein}" stroke-width="0.6" fill="none" opacity="${r(rand, 0.1, 0.3)}" filter="url(#warp2)"/>`);
  }
  for (let i = 0; i < 60; i++) {
    p.push(`<circle cx="${r(rand, 0, W)}" cy="${r(rand, 0, H)}" r="${r(rand, 0.5, 1.8)}" fill="${vein}" opacity="${r(rand, 0.08, 0.25)}"/>`);
  }
  return svg(p.join(''));
}

function goldGeo(seed) {
  const rand = rng(seed);
  const p = [];
  p.push(`<defs>
    <linearGradient id="gb" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#10331f"/><stop offset="0.45" stop-color="#0b2417"/><stop offset="1" stop-color="#061a0f"/></linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#e8d7a8"/><stop offset="0.5" stop-color="#c9a227"/><stop offset="1" stop-color="#a8851c"/></linearGradient>
    <radialGradient id="sh" cx="0.3" cy="0.15" r="0.9">
      <stop offset="0" stop-color="#e8d7a8" stop-opacity="0.18"/><stop offset="1" stop-color="#e8d7a8" stop-opacity="0"/></radialGradient>
  </defs>`);
  p.push(`<rect width="${W}" height="${H}" fill="url(#gb)"/>`);
  const step = 110;
  for (let x = -H; x < W + H; x += step) {
    p.push(`<line x1="${x}" y1="0" x2="${x + H}" y2="${H}" stroke="url(#gold)" stroke-width="1.5" opacity="0.55"/>`);
    p.push(`<line x1="${x}" y1="0" x2="${x - H}" y2="${H}" stroke="url(#gold)" stroke-width="1.5" opacity="0.55"/>`);
  }
  for (let x = -H + step / 2; x < W + H; x += step) {
    p.push(`<line x1="${x}" y1="0" x2="${x + H}" y2="${H}" stroke="#e8d7a8" stroke-width="0.6" opacity="0.22"/>`);
    p.push(`<line x1="${x}" y1="0" x2="${x - H}" y2="${H}" stroke="#e8d7a8" stroke-width="0.6" opacity="0.22"/>`);
  }
  for (let gx = 0; gx <= W; gx += step) {
    for (let gy = ((gx / step) % 2) * (step / 2); gy <= H; gy += step) {
      const s = r(rand, 16, 26);
      p.push(`<path d="M${gx} ${gy - s} L${gx + s} ${gy} L${gx} ${gy + s} L${gx - s} ${gy} Z" fill="none" stroke="url(#gold)" stroke-width="1.8" opacity="0.8"/>`);
      p.push(`<path d="M${gx} ${gy - s * 0.4} L${gx + s * 0.4} ${gy} L${gx} ${gy + s * 0.4} L${gx - s * 0.4} ${gy} Z" fill="#c9a227" opacity="0.55"/>`);
    }
  }
  p.push(`<rect width="${W}" height="${H}" fill="url(#sh)"/>`);
  return svg(p.join(''));
}

function arabesque() {
  const T = 300, c = T / 2;
  const star = (s, rot) => {
    const pts = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 - Math.PI / 2 + rot;
      const rad = i % 2 === 0 ? s : s * 0.55;
      pts.push([c + Math.cos(a) * rad, c + Math.sin(a) * rad]);
    }
    return 'M ' + pts.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join(' L ') + ' Z';
  };
  const p = [];
  p.push(`<defs>
    <linearGradient id="ag" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0f2f1d"/><stop offset="1" stop-color="#07180f"/></linearGradient>
    <linearGradient id="agold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#e8d7a8"/><stop offset="0.6" stop-color="#c9a227"/><stop offset="1" stop-color="#9d7c1a"/></linearGradient>
    <pattern id="t" width="${T}" height="${T}" patternUnits="userSpaceOnUse">
      <rect width="${T}" height="${T}" fill="url(#ag)"/>
      <g fill="none" stroke="url(#agold)">
        <path d="${star(128, 0)}" stroke-width="2.4" opacity="0.8"/>
        <path d="${star(128, Math.PI / 16)}" stroke-width="1.6" opacity="0.6"/>
        <path d="${star(74, Math.PI / 16)}" stroke-width="1.3" opacity="0.55"/>
        <circle cx="${c}" cy="${c}" r="30" stroke-width="1.4" opacity="0.7"/>
        <circle cx="${c}" cy="${c}" r="12" stroke-width="1.2" opacity="0.8"/>
        <g opacity="0.5" stroke-width="1.1">
          <path d="M ${c} 0 L ${c} ${c - 30}"/><path d="M ${c} ${T} L ${c} ${c + 30}"/>
          <path d="M 0 ${c} L ${c - 30} ${c}"/><path d="M ${T} ${c} L ${c + 30} ${c}"/>
          <path d="M 0 0 L ${c - 60} ${c - 60}"/><path d="M ${T} ${T} L ${c + 60} ${c + 60}"/>
          <path d="M ${T} 0 L ${c + 60} ${c - 60}"/><path d="M 0 ${T} L ${c - 60} ${c + 60}"/>
        </g>
      </g>
      <circle cx="${c}" cy="${c}" r="5" fill="#e8d7a8" opacity="0.85"/>
      <g fill="none" stroke="url(#agold)" opacity="0.5" stroke-width="1"><path d="M 0 0 L 46 46 M ${T} 0 L ${T-46} 46 M 0 ${T} L 46 ${T-46} M ${T} ${T} L ${T-46} ${T-46}"/></g>
    </pattern>
    <radialGradient id="agsh" cx="0.32" cy="0.18" r="0.9">
      <stop offset="0" stop-color="#e8d7a8" stop-opacity="0.13"/><stop offset="1" stop-color="#e8d7a8" stop-opacity="0"/></radialGradient>
  </defs>`);
  p.push(`<rect width="${W}" height="${H}" fill="url(#t)"/><rect width="${W}" height="${H}" fill="url(#agsh)"/>`);
  return svg(p.join(''));
}

function wood(seed) {
  const rand = rng(seed);
  const p = [];
  p.push(`<defs>
    <linearGradient id="wb" x1="0" y1="0" x2="0.2" y2="1">
      <stop offset="0" stop-color="#a5763f"/><stop offset="0.35" stop-color="#8a5d31"/><stop offset="0.75" stop-color="#6d4726"/><stop offset="1" stop-color="#573619"/></linearGradient>
    <filter id="gwarp" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.004 0.09" numOctaves="4" seed="12" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="gsoft"><feGaussianBlur stdDeviation="0.8"/></filter>
    <radialGradient id="vig" cx="0.5" cy="0.4" r="0.85">
      <stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.28"/></radialGradient>
  </defs>`);
  p.push(`<rect width="${W}" height="${H}" fill="url(#wb)"/>`);
  const grain = [];
  for (let i = 0; i < 120; i++) {
    const y = r(rand, 0, H);
    const col = ['#3d2916', '#8a6038', '#a97a48', '#2f1f10', '#c08d55'][Math.floor(r(rand, 0, 5))];
    grain.push(`<path d="M-40 ${y} C ${W * 0.3} ${y + r(rand, -6, 6)}, ${W * 0.65} ${y + r(rand, -8, 8)}, ${W + 40} ${y + r(rand, -5, 5)}" stroke="${col}" stroke-width="${r(rand, 0.5, 3.2)}" fill="none" opacity="${r(rand, 0.1, 0.4)}"/>`);
  }
  p.push(`<g filter="url(#gwarp)">${grain.join('')}</g>`);
  for (let i = 0; i < 5; i++) {
    const cx = r(rand, 100, W - 100), cy = r(rand, 100, H - 100);
    for (let k = 1; k <= 4; k++) {
      p.push(`<ellipse cx="${cx}" cy="${cy}" rx="${r(rand, 120, 320)}" ry="${r(rand, 30, 80)}" fill="none" stroke="#2f1f10" stroke-width="${r(rand, 0.8, 2)}" opacity="${r(rand, 0.1, 0.24)}" transform="rotate(${r(rand, -6, 6)} ${cx} ${cy})" filter="url(#gsoft)"/>`);
    }
  }
  for (let k = 0; k < 3; k++) {
    const cx = r(rand, 120, W - 120), cy = r(rand, 100, H - 100);
    for (let ring = 1; ring <= 7; ring++) {
      p.push(`<ellipse cx="${cx}" cy="${cy}" rx="${ring * 15}" ry="${ring * 8}" fill="none" stroke="#2b1a0c" stroke-width="${1.6 - ring * 0.1}" opacity="${0.6 - ring * 0.05}" transform="rotate(${r(rand, -6, 6)} ${cx} ${cy})"/>`);
    }
    p.push(`<ellipse cx="${cx}" cy="${cy}" rx="8" ry="5" fill="#241408" opacity="0.6"/>`);
  }
  p.push(`<rect width="${W}" height="${H}" fill="url(#vig)"/>`);
  return svg(p.join(''));
}

function terrazzo(seed) {
  const rand = rng(seed);
  const p = [];
  const chips = ['#0b2417', '#c9a227', '#8a6f4a', '#b8b09a', '#2f4f3f', '#d9b969', '#6f7f6a', '#e3d7bd'];
  p.push(`<rect width="${W}" height="${H}" fill="#f2ece0"/>`);
  for (let i = 0; i < 300; i++) {
    const cx = r(rand, 0, W), cy = r(rand, 0, H);
    const n = Math.floor(r(rand, 4, 7));
    const rad = r(rand, 6, 24);
    const pts = [];
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + r(rand, -0.35, 0.35);
      const rr = rad * r(rand, 0.55, 1.2);
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * r(rand, 0.55, 1)]);
    }
    const d = 'M ' + pts.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join(' L ') + ' Z';
    p.push(`<path d="${d}" fill="${chips[Math.floor(r(rand, 0, chips.length))]}" opacity="${r(rand, 0.6, 0.95)}"/>`);
  }
  return svg(p.join(''));
}

function floral(seed, bg, petalA, petalB, center, leaf, dark) {
  const rand = rng(seed);
  const p = [];
  p.push(`<defs>
    <linearGradient id="pf" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${petalA}"/><stop offset="1" stop-color="${petalB}"/></linearGradient>
    <filter id="psh"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="${dark ? '#000000' : '#8a7f66'}" flood-opacity="0.22"/></filter>
  </defs>`);
  p.push(`<rect width="${W}" height="${H}" fill="${bg}"/>`);
  const flower = (cx, cy, s, rot) => {
    let g = `<g filter="url(#psh)" transform="rotate(${rot} ${cx} ${cy})">`;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 360;
      g += `<ellipse cx="${cx}" cy="${cy - s * 0.52}" rx="${s * 0.2}" ry="${s * 0.5}" fill="url(#pf)" transform="rotate(${a} ${cx} ${cy})"/>`;
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 360 + 22.5;
      g += `<ellipse cx="${cx}" cy="${cy - s * 0.3}" rx="${s * 0.13}" ry="${s * 0.3}" fill="${petalA}" opacity="0.9" transform="rotate(${a} ${cx} ${cy})"/>`;
    }
    g += `<circle cx="${cx}" cy="${cy}" r="${s * 0.17}" fill="${center}"/>`;
    g += `<circle cx="${cx}" cy="${cy}" r="${s * 0.08}" fill="${bg}" opacity="0.45"/>`;
    return g + '</g>';
  };
  const cols = 4, rows = 3;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const cx = (i + 0.5) * (W / cols) + (j % 2 ? W / cols / 2 : 0) - (j % 2 ? 40 : 0);
      const cy = (j + 0.5) * (H / rows) + r(rand, -18, 18);
      const s = r(rand, 62, 96);
      p.push(flower(cx, cy, s, r(rand, -14, 14)));
      p.push(`<ellipse cx="${cx + s * 0.85}" cy="${cy + s * 0.55}" rx="${s * 0.3}" ry="${s * 0.11}" fill="${leaf}" opacity="0.75" transform="rotate(${r(rand, -35, 35)} ${cx + s * 0.85} ${cy + s * 0.55})"/>`);
      p.push(`<ellipse cx="${cx - s * 0.8}" cy="${cy + s * 0.6}" rx="${s * 0.26}" ry="${s * 0.1}" fill="${leaf}" opacity="0.55" transform="rotate(${r(rand, -35, 35)} ${cx - s * 0.8} ${cy + s * 0.6})"/>`);
    }
  }
  return svg(p.join(''));
}

const files = {
  'marble-cream.svg': marble(11, { base: ['#fdfaf3', '#f4ecdd', '#e8dcc7'], cloud: '#cfd6cc', vein: '#7d8878', veinLight: '#ffffff', seedNum: 4 }),
  'marble-green.svg': marble(27, { base: ['#123a24', '#0b2417', '#05150c'], cloud: '#1c4630', vein: '#d9b969', veinLight: '#f0e6cc', seedNum: 9 }),
  'gold-geo.svg': goldGeo(5),
  'arabesque.svg': arabesque(),
  'wood-walnut.svg': wood(19),
  'terrazzo.svg': terrazzo(31),
  'floral-ivory.svg': floral(7, '#f8f3e7', '#efe4cc', '#ddcfae', '#c9a227', '#93a189', false),
  'floral-green.svg': floral(13, '#0b2417', '#1e4d34', '#123a26', '#d9b969', '#2f5b3f', true),
};

for (const [name, content] of Object.entries(files)) {
  writeFileSync(`${OUT}/${name}`, content);
  console.log(name, (content.length / 1024).toFixed(1) + 'KB');
}
