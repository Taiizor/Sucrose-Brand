/**
 * Updater window backgrounds: dark, low-contrast abstract textures (circuit, shards, streaks,
 * waves, ribbon) in a theme's palette, after the legacy updater's random backgrounds. The window
 * draws the logo and a progress ring over the centre and a status line at the bottom, so the
 * textures stay quiet. Every background is pure SVG from a numeric seed, so it is reproducible.
 */

/** Side of the square canvas every background is drawn on. */
export const UPDATER_SIZE = 1024;

const f = (n) => {
  const v = Math.round(n * 100) / 100;
  return String(Object.is(v, -0) ? 0 : v);
};
const f3 = (n) => {
  const v = Math.round(n * 1000) / 1000;
  return String(Object.is(v, -0) ? 0 : v);
};
const TAU = Math.PI * 2;

/** Deterministic 32-bit PRNG (mulberry32). */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(rand) {
  const u = Math.max(rand(), 1e-9);
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v);
}

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
function rgbToHex(rgb) {
  return '#' + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
}
function mix(a, b, t) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return rgbToHex(A.map((v, i) => v + (B[i] - v) * t));
}

function stopsXml(stops) {
  return stops
    .map(([o, c, op = 1]) => '<stop offset="' + f3(o) + '" stop-color="' + c + '"' + (op < 1 ? ' stop-opacity="' + f3(op) + '"' : '') + '/>')
    .join('');
}
function lin(id, x1, y1, x2, y2, stops) {
  return '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="' + f(x1) + '" y1="' + f(y1) + '" x2="' + f(x2) + '" y2="' + f(y2) + '">' + stopsXml(stops) + '</linearGradient>';
}
function rad(id, cx, cy, r, stops, extra = '') {
  return '<radialGradient id="' + id + '" gradientUnits="userSpaceOnUse" cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(r) + '"' + extra + '>' + stopsXml(stops) + '</radialGradient>';
}
function blur(id, sd, w, h) {
  return '<filter id="' + id + '" filterUnits="userSpaceOnUse" x="' + f(-w * 0.25) + '" y="' + f(-h * 0.25) + '" width="' + f(w * 1.5) + '" height="' + f(h * 1.5) + '"><feGaussianBlur stdDeviation="' + f(sd) + '"/></filter>';
}
function wrap(w, h, defs, body) {
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">\n<defs>\n' + defs + '\n</defs>\n' + body + '\n</svg>\n';
}

/** The colours a theme lends to its backgrounds. */
function themeColors(theme) {
  const [a0, a1, a2] = theme.arms;
  return {
    a0: a0[0], a0d: a0[1],
    a1: a1[0], a1d: a1[1],
    a2: a2[0], a2d: a2[1],
    core: theme.core,
    bgTop: theme.tileBg[0],
    bgBottom: theme.tileBg[1],
    accent: theme.accent,
    accentLight: theme.accentLight,
  };
}

// ---------------------------------------------------------------------------------------------
// Updater backgrounds (square)
// ---------------------------------------------------------------------------------------------

function updateBase(uid, S, c, rand) {
  const top = mix(c.bgTop, '#000000', 0.25);
  const bottom = mix(c.bgBottom, '#000000', 0.45);
  const defs =
    lin(uid + '-bg', 0, 0, S * 0.35, S, [[0, top], [1, bottom]]) +
    rad(uid + '-vig', S / 2, S / 2, S * 0.75, [[0.45, '#000000', 0], [1, '#000000', 0.55]]);
  return { defs, bg: '<rect width="' + S + '" height="' + S + '" fill="url(#' + uid + '-bg)"/>', vignette: '<rect width="' + S + '" height="' + S + '" fill="url(#' + uid + '-vig)"/>' };
}

function updateCircuit(uid, S, c, rand) {
  const base = updateBase(uid, S, c, rand);
  const G = S / 32;
  const dim = mix(c.a2, '#94A3B8', 0.55);
  const glowCols = [c.a0, c.a1, c.a2];
  let dimTraces = '';
  let hotTraces = '';
  let nodes = '';
  const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  for (let k = 0; k < 190; k++) {
    let x = Math.floor(rand() * 33);
    let y = Math.floor(rand() * 33);
    let d = Math.floor(rand() * 4);
    let pts = [[x, y]];
    const segs = 2 + Math.floor(rand() * 4);
    for (let s = 0; s < segs; s++) {
      const len = 2 + Math.floor(rand() * 7);
      x += dirs[d][0] * len;
      y += dirs[d][1] * len;
      pts.push([x, y]);
      d = (d + (rand() < 0.5 ? 1 : 3)) % 4;
    }
    const path = 'M' + pts.map(([px, py]) => f(px * G) + ' ' + f(py * G)).join('L');
    if (rand() < 0.08) {
      const col = glowCols[k % 3];
      hotTraces += '<path d="' + path + '" fill="none" stroke="' + col + '" stroke-opacity="0.32" stroke-width="2" stroke-linejoin="round"/>';
      const [ex, ey] = pts[pts.length - 1];
      nodes += '<circle cx="' + f(ex * G) + '" cy="' + f(ey * G) + '" r="4.5" fill="' + mix(c.bgBottom, '#000000', 0.3) + '" stroke="' + col + '" stroke-opacity="0.55" stroke-width="1.8"/>';
    } else {
      dimTraces += '<path d="' + path + '" fill="none" stroke="' + dim + '" stroke-opacity="' + f3(0.06 + rand() * 0.1) + '" stroke-width="1.6"/>';
    }
  }
  let dots = '';
  for (let gx = 0; gx <= 32; gx += 2) for (let gy = 0; gy <= 32; gy += 2) dots += '<circle cx="' + f(gx * G) + '" cy="' + f(gy * G) + '" r="1" fill="' + dim + '" fill-opacity="0.12"/>';
  const defs = base.defs + blur(uid + '-glow', 5, S, S) + rad(uid + '-core', S / 2, S / 2, S * 0.5, [[0, c.core, 0.08], [1, c.core, 0]]);
  const body =
    base.bg +
    '<rect width="' + S + '" height="' + S + '" fill="url(#' + uid + '-core)"/>' +
    dots + dimTraces +
    '<g filter="url(#' + uid + '-glow)" style="mix-blend-mode:screen" opacity="0.6">' + hotTraces + '</g>' +
    hotTraces + nodes + base.vignette;
  return wrap(S, S, defs, body);
}

function updateShards(uid, S, c, rand) {
  const base = updateBase(uid, S, c, rand);
  const tint = mix(c.a2, '#E2E8F0', 0.55);
  let back = '';
  let front = '';
  const shard = (x, y, ang, len, wid, op, edge) => {
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    const px = -dy * wid * 0.5;
    const py = dx * wid * 0.5;
    const skew = (rand() - 0.5) * 0.6;
    const tip = [x + dx * len + px * skew, y + dy * len + py * skew];
    const d = 'M' + f(x - px) + ' ' + f(y - py) + 'L' + f(x + px) + ' ' + f(y + py) + 'L' + f(tip[0]) + ' ' + f(tip[1]) + 'Z';
    return '<path d="' + d + '" fill="' + tint + '" fill-opacity="' + f3(op) + '"' + (edge ? ' stroke="#FFFFFF" stroke-opacity="' + f3(edge) + '" stroke-width="1"' : '') + '/>';
  };
  for (let i = 0; i < 70; i++) {
    const ang = -0.55 + gauss(rand) * 0.35 + (rand() < 0.5 ? Math.PI : 0);
    back += shard(rand() * S, rand() * S, ang, 140 + rand() * 420, 30 + rand() * 90, 0.02 + rand() * 0.045, 0);
  }
  for (let i = 0; i < 80; i++) {
    const ang = -0.55 + gauss(rand) * 0.3 + (rand() < 0.5 ? Math.PI : 0);
    front += shard(rand() * S, rand() * S, ang, 90 + rand() * 360, 12 + rand() * 60, 0.015 + rand() * 0.05, 0.05 + rand() * 0.07);
  }
  // A brighter cluster in the lower left corner.
  let bright = '';
  for (let i = 0; i < 26; i++) {
    const x = rand() * S * 0.35;
    const y = S * 0.72 + rand() * S * 0.3;
    bright += shard(x, y, -0.7 + gauss(rand) * 0.25, 60 + rand() * 220, 8 + rand() * 30, 0.06 + rand() * 0.12, 0.16);
  }
  const defs = base.defs + blur(uid + '-soft', 3.5, S, S) + rad(uid + '-lift', S * 0.15, S * 0.9, S * 0.45, [[0, tint, 0.12], [1, tint, 0]]);
  const body =
    base.bg +
    '<rect width="' + S + '" height="' + S + '" fill="url(#' + uid + '-lift)"/>' +
    '<g filter="url(#' + uid + '-soft)">' + back + '</g>' + front + bright + base.vignette;
  return wrap(S, S, defs, body);
}

function updateStreaks(uid, S, c, rand) {
  const base = updateBase(uid, S, c, rand);
  let lines = '';
  const corner = (cx, cy, inward, col) => {
    let s = '';
    for (let i = 0; i < 520; i++) {
      const along = (rand() - 0.5) * S * 1.2;
      const depth = -Math.log(Math.max(rand(), 1e-6)) * S * 0.16;
      // Axis along the corner's diagonal edge and the inward direction.
      const x = cx + along * Math.SQRT1_2 + inward[0] * depth;
      const y = cy - along * Math.SQRT1_2 * (inward[0] * inward[1] < 0 ? -1 : 1) + inward[1] * depth;
      const len = 14 + rand() * 70;
      const op = Math.max(0, 0.7 * Math.exp(-depth / (S * 0.22)) * (0.4 + rand() * 0.6) * (1 - Math.abs(along) / (S * 0.7)));
      if (op < 0.02) continue;
      const hx = Math.SQRT1_2 * len * 0.5;
      s += '<line x1="' + f(x - hx) + '" y1="' + f(y + hx) + '" x2="' + f(x + hx) + '" y2="' + f(y - hx) + '" stroke="' + col + '" stroke-opacity="' + f3(op) + '" stroke-width="' + f(1 + rand() * 1.4) + '"/>';
    }
    return s;
  };
  lines += corner(S, 0, [-Math.SQRT1_2, Math.SQRT1_2], mix(c.a1, '#FFFFFF', 0.15));
  lines += corner(0, S, [Math.SQRT1_2, -Math.SQRT1_2], mix(c.a0, '#FFFFFF', 0.15));
  const defs =
    base.defs +
    blur(uid + '-glow', 6, S, S) +
    rad(uid + '-tr', S, 0, S * 0.55, [[0, c.a1d, 0.22], [1, c.a1d, 0]]) +
    rad(uid + '-bl', 0, S, S * 0.55, [[0, c.a0d, 0.22], [1, c.a0d, 0]]);
  const body =
    base.bg +
    '<rect width="' + S + '" height="' + S + '" fill="url(#' + uid + '-tr)"/>' +
    '<rect width="' + S + '" height="' + S + '" fill="url(#' + uid + '-bl)"/>' +
    '<g filter="url(#' + uid + '-glow)" style="mix-blend-mode:screen" opacity="0.8">' + lines + '</g>' + lines + base.vignette;
  return wrap(S, S, defs, body);
}

function wavePath(rand, S, x0, y1, amp, phase, freq, toCorner) {
  // A wavy edge from (x0, 0) to (S, y1), closed through the top right corner.
  const pts = [];
  const n = 48;
  const ex = S - x0;
  const ey = y1;
  const len = Math.hypot(ex, ey);
  const nx = -ey / len;
  const ny = ex / len;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const w = amp * Math.sin(TAU * freq * t + phase) + amp * 0.45 * Math.sin(TAU * freq * 2.3 * t + phase * 1.7);
    const env = Math.sin(Math.PI * t);
    pts.push([x0 + ex * t + nx * w * env, ey * t + ny * w * env]);
  }
  let d = 'M' + f(pts[0][0]) + ' ' + f(pts[0][1]);
  for (let i = 1; i < pts.length; i++) d += 'L' + f(pts[i][0]) + ' ' + f(pts[i][1]);
  return { d: d + (toCorner ? 'L' + S + ' 0Z' : ''), pts };
}

function updateWaves(uid, S, c, rand) {
  const base = updateBase(uid, S, c, rand);
  const tone = mix(c.bgTop, '#3B4260', 0.35);
  const line = mix(c.a2, '#CBD5E1', 0.6);
  let layers = '';
  let fine = '';
  const cluster = (flip) => {
    let s = '';
    for (let k = 0; k < 6; k++) {
      const x0 = S * (0.18 + k * 0.11) + rand() * 30;
      const y1 = S * (0.82 - k * 0.11) - rand() * 30;
      const { d, pts } = wavePath(rand, S, x0, y1, 26 + rand() * 30, rand() * TAU, 1 + rand() * 0.8, true);
      const fill = mix(tone, '#FFFFFF', 0.012 * k);
      s += '<path d="' + d + '" fill="' + fill + '" fill-opacity="0.9" filter="url(#' + uid + '-shadow)"/>';
      if (k === 1) {
        for (let j = 1; j <= 26; j++) {
          const off = j * 3.2;
          fine += '<path d="M' + pts.map(([px, py]) => f(px + off * 0.7) + ' ' + f(py - off * 0.7)).join('L') + '" fill="none" stroke="' + line + '" stroke-opacity="0.05" stroke-width="1"' + (flip ? ' transform="rotate(180 ' + S / 2 + ' ' + S / 2 + ')"' : '') + '/>';
        }
      }
    }
    return flip ? '<g transform="rotate(180 ' + S / 2 + ' ' + S / 2 + ')">' + s + '</g>' : s;
  };
  layers += cluster(false) + cluster(true);
  const defs =
    base.defs +
    '<filter id="' + uid + '-shadow" filterUnits="userSpaceOnUse" x="-100" y="-100" width="' + (S + 200) + '" height="' + (S + 200) + '"><feDropShadow dx="-6" dy="8" stdDeviation="12" flood-color="#000000" flood-opacity="0.55"/></filter>' +
    rad(uid + '-sheen', S * 0.8, S * 0.15, S * 0.6, [[0, c.a2, 0.1], [1, c.a2, 0]]);
  const body = base.bg + layers + fine + '<rect width="' + S + '" height="' + S + '" fill="url(#' + uid + '-sheen)"/>' + base.vignette;
  return wrap(S, S, defs, body);
}

function updateRibbon(uid, S, c, rand) {
  const base = updateBase(uid, S, c, rand);
  const col = mix(c.accentLight, '#FFFFFF', 0.45);
  const ribbon = (y0, y1, spread, count, op, twist) => {
    let s = '';
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1) - 0.5;
      const a = y0 + t * spread;
      const b = y1 - t * spread * 0.6;
      const c1y = y0 + S * 0.42 + t * spread * twist;
      const c2y = y1 - S * 0.5 - t * spread * twist;
      s += '<path d="M' + f(-40) + ' ' + f(a) + 'C' + f(S * 0.32) + ' ' + f(c1y) + ' ' + f(S * 0.62) + ' ' + f(c2y) + ' ' + f(S + 40) + ' ' + f(b) + '" fill="none" stroke="' + col + '" stroke-opacity="' + f3(op * (1 - Math.abs(t) * 0.8)) + '" stroke-width="1.3"/>';
    }
    return s;
  };
  const defs =
    base.defs +
    rad(uid + '-spot', S * 0.42, -S * 0.1, S * 0.95, [[0, mix(c.bgTop, '#FFFFFF', 0.14), 0.55], [1, c.bgTop, 0]]) +
    blur(uid + '-soft', 10, S, S);
  const body =
    base.bg +
    '<rect width="' + S + '" height="' + S + '" fill="url(#' + uid + '-spot)"/>' +
    '<g filter="url(#' + uid + '-soft)" opacity="0.7">' + ribbon(S * 0.66, S * 0.42, 150, 22, 0.16, 2.4) + '</g>' +
    ribbon(S * 0.66, S * 0.42, 150, 60, 0.07, 2.4) +
    ribbon(S * 0.86, S * 0.7, 90, 34, 0.035, -1.6) +
    base.vignette;
  return wrap(S, S, defs, body);
}

/** The background styles, by the name `tokens.json` uses. */
export const UPDATER_STYLES = {
  circuit: updateCircuit,
  shards: updateShards,
  streaks: updateStreaks,
  waves: updateWaves,
  ribbon: updateRibbon,
};

/**
 * Builds one updater background as a square SVG in the theme's colours. The designs are tuned
 * for a 1024 x 1024 canvas (stroke widths, blur radii), so the size is fixed here and PNGs are
 * scaled from it.
 */
export function buildUpdaterBackgroundSvg(theme, { style, seed }) {
  const fn = UPDATER_STYLES[style];
  if (!fn) throw new Error('buildUpdaterBackgroundSvg: unknown style "' + style + '"');
  return fn('u-' + style + '-' + seed, UPDATER_SIZE, themeColors(theme), mulberry32(seed));
}
