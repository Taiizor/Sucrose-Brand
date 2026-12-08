/**
 * Modular vector illustration factory for Sucrose Discord Rich Presence critters.
 * Renders 9 recognizable animal species x 4 distinct variants (36 circle-safe 512x512 assets).
 * Every critter stays within the central r <= 214px circular safe-zone for Discord RP cropping.
 */

const f = (n) => {
  const v = Math.round(n * 100) / 100;
  return String(Object.is(v, -0) ? 0 : v);
};

function wrapSvg(defs, body) {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">\n` +
    (defs ? `<defs>\n${defs}\n</defs>\n` : '') +
    `${body}\n</svg>\n`
  );
}

function lin(id, x1, y1, x2, y2, stops) {
  const s = stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('');
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}">${s}</linearGradient>`;
}

function sparkle(cx, cy, r, fill = '#FDE047', op = 0.92) {
  const k = r * 0.28;
  return (
    `<path d="M${f(cx)} ${f(cy - r)} Q${f(cx + k)} ${f(cy - k)} ${f(cx + r)} ${f(cy)} ` +
    `Q${f(cx + k)} ${f(cy + k)} ${f(cx)} ${f(cy + r)} Q${f(cx - k)} ${f(cy + k)} ${f(cx - r)} ${f(cy)} ` +
    `Q${f(cx - k)} ${f(cy - k)} ${f(cx)} ${f(cy - r)}Z" fill="${fill}" opacity="${op}"/>`
  );
}

function drawZzz(x, y) {
  // Attributes sit on each <text> (not a parent <g>) so outlineSvgText() can convert them standalone.
  const font = `font-family="'Inter', 'Segoe UI', system-ui, sans-serif" font-weight="800"`;
  return (
    `<g>` +
    `<text x="${f(x)}" y="${f(y)}" ${font} font-size="30" fill="#7DD3FC" opacity="0.95">Z</text>` +
    `<text x="${f(x + 24)}" y="${f(y - 24)}" ${font} font-size="22" fill="#A78BFA" opacity="0.88">z</text>` +
    `<text x="${f(x + 42)}" y="${f(y - 42)}" ${font} font-size="16" fill="#7BE3C4" opacity="0.8">z</text>` +
    `</g>`
  );
}

function drawCheeks(lx, rx, y, color = '#FB7185', op = 0.45) {
  return (
    `<ellipse cx="${f(lx)}" cy="${f(y)}" rx="21" ry="12" fill="${color}" opacity="${op}"/>` +
    `<ellipse cx="${f(rx)}" cy="${f(y)}" rx="21" ry="12" fill="${color}" opacity="${op}"/>`
  );
}

function drawEyes(uid, style, lx, rx, y, radius = 18, ink = '#0F172A') {
  if (style === 'happy') {
    return (
      `<path d="M${f(lx - 18)} ${f(y + 4)} Q${f(lx)} ${f(y - 18)} ${f(lx + 18)} ${f(y + 4)}" fill="none" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>` +
      `<path d="M${f(rx - 18)} ${f(y + 4)} Q${f(rx)} ${f(y - 18)} ${f(rx + 18)} ${f(y + 4)}" fill="none" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>`
    );
  }
  if (style === 'sleepy') {
    return (
      `<path d="M${f(lx - 17)} ${f(y - 2)} Q${f(lx)} ${f(y + 15)} ${f(lx + 17)} ${f(y - 2)}" fill="none" stroke="${ink}" stroke-width="7.5" stroke-linecap="round"/>` +
      `<path d="M${f(rx - 17)} ${f(y - 2)} Q${f(rx)} ${f(y + 15)} ${f(rx + 17)} ${f(y - 2)}" fill="none" stroke="${ink}" stroke-width="7.5" stroke-linecap="round"/>`
    );
  }
  if (style === 'wink') {
    return (
      `<circle cx="${f(lx)}" cy="${f(y)}" r="${f(radius)}" fill="${ink}"/>` +
      `<circle cx="${f(lx - radius * 0.34)}" cy="${f(y - radius * 0.34)}" r="${f(radius * 0.34)}" fill="#FFFFFF"/>` +
      `<circle cx="${f(lx + radius * 0.28)}" cy="${f(y + radius * 0.28)}" r="${f(radius * 0.14)}" fill="#FFFFFF" opacity="0.7"/>` +
      `<path d="M${f(rx - 18)} ${f(y + 4)} Q${f(rx)} ${f(y - 18)} ${f(rx + 18)} ${f(y + 4)}" fill="none" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>`
    );
  }
  if (style === 'shades') {
    const mid = (lx + rx) * 0.5;
    const lw = Math.max(48, (rx - lx) * 0.62);
    return (
      `<g>` +
      `<rect x="${f(lx - lw * 0.56)}" y="${f(y - 22)}" width="${f(lw)}" height="44" rx="14" fill="#0F172A" stroke="#38BDF8" stroke-width="4"/>` +
      `<rect x="${f(rx - lw * 0.44)}" y="${f(y - 22)}" width="${f(lw)}" height="44" rx="14" fill="#0F172A" stroke="#A855F7" stroke-width="4"/>` +
      `<rect x="${f(mid - 16)}" y="${f(y - 12)}" width="32" height="8" rx="4" fill="#64748B"/>` +
      `<path d="M${f(lx - lw * 0.4)} ${f(y - 14)} L${f(lx + lw * 0.1)} ${f(y - 14)} L${f(lx - lw * 0.2)} ${f(y + 12)} Z" fill="#6BC4F6" opacity="0.45"/>` +
      `<path d="M${f(rx - lw * 0.1)} ${f(y - 14)} L${f(rx + lw * 0.4)} ${f(y - 14)} L${f(rx + lw * 0.2)} ${f(y + 12)} Z" fill="#FB7185" opacity="0.45"/>` +
      `</g>`
    );
  }
  if (style === 'vr') {
    const mid = (lx + rx) * 0.5;
    const w = rx - lx + 86;
    return (
      `<g>` +
      `<rect x="${f(mid - w * 0.5)}" y="${f(y - 28)}" width="${f(w)}" height="56" rx="22" fill="#1E293B" stroke="#7BE3C4" stroke-width="5"/>` +
      `<rect x="${f(mid - w * 0.42)}" y="${f(y - 18)}" width="${f(w * 0.84)}" height="36" rx="14" fill="#090D1A"/>` +
      `<path d="M${f(lx - 14)} ${f(y)} H${f(lx + 14)} M${f(rx - 14)} ${f(y)} H${f(rx + 14)}" stroke="#6BC4F6" stroke-width="8" stroke-linecap="round"/>` +
      `<path d="M${f(mid - w * 0.36)} ${f(y - 16)} L${f(mid - w * 0.05)} ${f(y - 16)} L${f(mid - w * 0.22)} ${f(y + 14)} Z" fill="#FFFFFF" opacity="0.22"/>` +
      `</g>`
    );
  }
  if (style === 'glasses') {
    const mid = (lx + rx) * 0.5;
    return (
      `<g>` +
      `<circle cx="${f(lx)}" cy="${f(y)}" r="${f(radius)}" fill="${ink}"/>` +
      `<circle cx="${f(rx)}" cy="${f(y)}" r="${f(radius)}" fill="${ink}"/>` +
      `<circle cx="${f(lx - radius * 0.34)}" cy="${f(y - radius * 0.34)}" r="${f(radius * 0.32)}" fill="#FFFFFF"/>` +
      `<circle cx="${f(rx - radius * 0.34)}" cy="${f(y - radius * 0.34)}" r="${f(radius * 0.32)}" fill="#FFFFFF"/>` +
      `<circle cx="${f(lx)}" cy="${f(y)}" r="${f(radius + 14)}" fill="#E0F2FE" fill-opacity="0.16" stroke="#F5C466" stroke-width="6"/>` +
      `<circle cx="${f(rx)}" cy="${f(y)}" r="${f(radius + 14)}" fill="#E0F2FE" fill-opacity="0.16" stroke="#F5C466" stroke-width="6"/>` +
      `<path d="M${f(lx + radius + 14)} ${f(y - 2)} Q${f(mid)} ${f(y - 10)} ${f(rx - radius - 14)} ${f(y - 2)}" fill="none" stroke="#F5C466" stroke-width="6"/>` +
      `</g>`
    );
  }
  return (
    `<circle cx="${f(lx)}" cy="${f(y)}" r="${f(radius)}" fill="${ink}"/>` +
    `<circle cx="${f(rx)}" cy="${f(y)}" r="${f(radius)}" fill="${ink}"/>` +
    `<circle cx="${f(lx - radius * 0.34)}" cy="${f(y - radius * 0.34)}" r="${f(radius * 0.34)}" fill="#FFFFFF"/>` +
    `<circle cx="${f(rx - radius * 0.34)}" cy="${f(y - radius * 0.34)}" r="${f(radius * 0.34)}" fill="#FFFFFF"/>` +
    `<circle cx="${f(lx + radius * 0.28)}" cy="${f(y + radius * 0.28)}" r="${f(radius * 0.14)}" fill="#FFFFFF" opacity="0.7"/>` +
    `<circle cx="${f(rx + radius * 0.28)}" cy="${f(y + radius * 0.28)}" r="${f(radius * 0.14)}" fill="#FFFFFF" opacity="0.7"/>`
  );
}

function drawHeadWear(uid, hat, topY, halfW) {
  const cx = 256;
  if (!hat) return { defs: '', back: '', front: '' };

  if (hat === 'headphones') {
    const r = Math.min(160, halfW + 24);
    return {
      defs: lin(`${uid}-hp`, cx - r, topY, cx + r, topY + 120, [[0, '#6BC4F6'], [0.5, '#7BE3C4'], [1, '#6366F1']]),
      back: `<path d="M${f(cx - r)} ${f(topY + 115)} C${f(cx - r)} ${f(topY - 38)} ${f(cx + r)} ${f(topY - 38)} ${f(cx + r)} ${f(topY + 115)}" fill="none" stroke="url(#${uid}-hp)" stroke-width="20" stroke-linecap="round"/>`,
      front:
        `<rect x="${f(cx - r - 18)}" y="${f(topY + 80)}" width="38" height="78" rx="19" fill="url(#${uid}-hp)"/>` +
        `<rect x="${f(cx + r - 20)}" y="${f(topY + 80)}" width="38" height="78" rx="19" fill="url(#${uid}-hp)"/>` +
        `<rect x="${f(cx - r - 8)}" y="${f(topY + 96)}" width="12" height="44" rx="6" fill="#FFFFFF" opacity="0.35"/>` +
        `<rect x="${f(cx + r - 4)}" y="${f(topY + 96)}" width="12" height="44" rx="6" fill="#FFFFFF" opacity="0.35"/>`,
    };
  }
  if (hat === 'crown') {
    const cy = topY - 12;
    return {
      defs: lin(`${uid}-cr`, cx - 54, cy - 42, cx + 54, cy + 20, [[0, '#FDE047'], [1, '#F59E0B']]),
      back: '',
      front:
        `<g transform="rotate(-7 ${cx} ${f(cy)})">` +
        `<path d="M${cx - 52} ${f(cy + 16)} L${cx - 60} ${f(cy - 34)} L${cx - 24} ${f(cy - 10)} L${cx} ${f(cy - 44)} L${cx + 24} ${f(cy - 10)} L${cx + 60} ${f(cy - 34)} L${cx + 52} ${f(cy + 16)} Z" fill="url(#${uid}-cr)" stroke="#D97706" stroke-width="4" stroke-linejoin="round"/>` +
        `<circle cx="${cx}" cy="${f(cy - 2)}" r="7" fill="#38BDF8"/>` +
        `<circle cx="${cx - 28}" cy="${f(cy + 2)}" r="5" fill="#FB7185"/>` +
        `<circle cx="${cx + 28}" cy="${f(cy + 2)}" r="5" fill="#7BE3C4"/>` +
        `</g>`,
    };
  }
  if (hat === 'beanie') {
    const bw = Math.min(108, halfW * 0.85);
    return {
      defs: lin(`${uid}-bn`, cx - bw, topY - 60, cx + bw, topY + 25, [[0, '#38BDF8'], [1, '#4F46E5']]),
      back: '',
      front:
        `<circle cx="${cx}" cy="${f(topY - 56)}" r="20" fill="#E0F2FE"/>` +
        `<path d="M${f(cx - bw)} ${f(topY + 18)} C${f(cx - bw)} ${f(topY - 58)} ${f(cx + bw)} ${f(topY - 58)} ${f(cx + bw)} ${f(topY + 18)} Z" fill="url(#${uid}-bn)"/>` +
        `<rect x="${f(cx - bw - 6)}" y="${f(topY + 6)}" width="${f(bw * 2 + 12)}" height="28" rx="14" fill="#6BC4F6"/>` +
        `<rect x="${f(cx - bw + 12)}" y="${f(topY + 12)}" width="${f(bw * 2 - 24)}" height="6" rx="3" fill="#FFFFFF" opacity="0.35"/>`,
    };
  }
  if (hat === 'beret') {
    return {
      defs: lin(`${uid}-br`, cx - 80, topY - 40, cx + 80, topY + 25, [[0, '#FB7185'], [1, '#DB2777']]),
      back: '',
      front:
        `<g transform="rotate(-11 ${cx} ${f(topY)})">` +
        `<rect x="${cx - 4}" y="${f(topY - 56)}" width="8" height="16" rx="4" fill="#9D174D"/>` +
        `<ellipse cx="${cx + 6}" cy="${f(topY - 12)}" rx="88" ry="38" fill="url(#${uid}-br)"/>` +
        `<rect x="${cx - 64}" y="${f(topY + 12)}" width="128" height="16" rx="8" fill="#BE185D"/>` +
        `<ellipse cx="${cx - 18}" cy="${f(topY - 24)}" rx="36" ry="12" fill="#FFFFFF" opacity="0.22"/>` +
        `</g>`,
    };
  }
  if (hat === 'wizard') {
    return {
      defs: lin(`${uid}-wz`, cx - 56, topY - 68, cx + 66, topY + 20, [[0, '#818CF8'], [0.6, '#4F46E5'], [1, '#1E1B4B']]),
      back: '',
      front:
        `<ellipse cx="${cx}" cy="${f(topY + 18)}" rx="108" ry="22" fill="#312E81"/>` +
        `<path d="M${cx - 64} ${f(topY + 14)} L${cx + 8} ${f(topY - 70)} L${cx + 64} ${f(topY + 14)} Z" fill="url(#${uid}-wz)"/>` +
        `<path d="M${cx - 56} ${f(topY - 2)} Q${cx} ${f(topY + 12)} ${cx + 56} ${f(topY - 2)}" fill="none" stroke="#F5C466" stroke-width="11" stroke-linecap="round"/>` +
        `${sparkle(cx - 10, topY - 30, 9, '#FDE047')}` +
        `${sparkle(cx + 22, topY - 14, 7, '#7BE3C4')}`,
    };
  }
  if (hat === 'mushroom') {
    return {
      defs: lin(`${uid}-ms`, cx - 90, topY - 55, cx + 90, topY + 20, [[0, '#FB7185'], [1, '#E11D48']]),
      back: '',
      front:
        `<ellipse cx="${cx}" cy="${f(topY + 16)}" rx="68" ry="16" fill="#FEF3C7"/>` +
        `<path d="M${cx - 98} ${f(topY + 12)} C${cx - 96} ${f(topY - 64)} ${cx + 96} ${f(topY - 64)} ${cx + 98} ${f(topY + 12)} Z" fill="url(#${uid}-ms)"/>` +
        `<circle cx="${cx - 46}" cy="${f(topY - 16)}" r="16" fill="#FFF1F2" opacity="0.92"/>` +
        `<circle cx="${cx + 42}" cy="${f(topY - 20)}" r="14" fill="#FFF1F2" opacity="0.92"/>` +
        `<circle cx="${cx + 4}" cy="${f(topY - 34)}" r="12" fill="#FFF1F2" opacity="0.92"/>`,
    };
  }
  if (hat === 'nightcap') {
    return {
      defs: lin(`${uid}-nc`, cx - 75, topY - 60, cx + 80, topY + 25, [[0, '#7DD3FC'], [1, '#6366F1']]),
      back: '',
      front:
        `<path d="M${cx - 72} ${f(topY + 14)} C${cx - 54} ${f(topY - 58)} ${cx + 48} ${f(topY - 56)} ${cx + 104} ${f(topY - 10)} C${cx + 80} ${f(topY + 6)} ${cx + 58} ${f(topY + 12)} ${cx - 72} ${f(topY + 14)} Z" fill="url(#${uid}-nc)"/>` +
        `<circle cx="${cx + 106}" cy="${f(topY - 6)}" r="18" fill="#F8FAFC"/>` +
        `<rect x="${cx - 78}" y="${f(topY + 4)}" width="154" height="24" rx="12" fill="#E0F2FE"/>`,
    };
  }
  if (hat === 'flowers') {
    const fy = topY - 2;
    const daisy = (dx, dy, c1, c2) =>
      `<g transform="translate(${f(dx)} ${f(dy)})">` +
      `<circle cx="0" cy="-12" r="9" fill="${c1}"/><circle cx="11" cy="-4" r="9" fill="${c1}"/>` +
      `<circle cx="7" cy="9" r="9" fill="${c1}"/><circle cx="-7" cy="9" r="9" fill="${c1}"/>` +
      `<circle cx="-11" cy="-4" r="9" fill="${c1}"/><circle cx="0" cy="0" r="8" fill="${c2}"/>` +
      `</g>`;
    return {
      defs: '',
      back: '',
      front:
        `<ellipse cx="${cx - 46}" cy="${f(fy + 8)}" rx="18" ry="8" transform="rotate(-24 ${cx - 46} ${f(fy + 8)})" fill="#34D399"/>` +
        `<ellipse cx="${cx + 46}" cy="${f(fy + 8)}" rx="18" ry="8" transform="rotate(24 ${cx + 46} ${f(fy + 8)})" fill="#34D399"/>` +
        daisy(cx - 26, fy + 2, '#FDA4AF', '#FDE047') +
        daisy(cx + 26, fy + 2, '#C4B5FD', '#FDE047') +
        daisy(cx, fy - 12, '#FFF1F2', '#FB7185'),
    };
  }
  if (hat === 'detective') {
    return {
      defs: lin(`${uid}-dt`, cx - 70, topY - 45, cx + 70, topY + 25, [[0, '#D97706'], [1, '#78350F']]),
      back: '',
      front:
        `<ellipse cx="${cx}" cy="${f(topY + 14)}" rx="94" ry="18" fill="#92400E"/>` +
        `<path d="M${cx - 66} ${f(topY + 12)} C${cx - 62} ${f(topY - 46)} ${cx + 62} ${f(topY - 46)} ${cx + 66} ${f(topY + 12)} Z" fill="url(#${uid}-dt)"/>` +
        `<circle cx="${cx}" cy="${f(topY - 30)}" r="9" fill="#FDE047"/>` +
        `<path d="M${cx - 58} ${f(topY - 2)} H${cx + 58}" stroke="#F59E0B" stroke-width="4" opacity="0.5"/>`,
    };
  }
  return { defs: '', back: '', front: '' };
}

function drawScarf(uid, y = 342, width = 160, palette = ['#38BDF8', '#3ABA98']) {
  const cx = 256;
  const hw = width * 0.5;
  const sx = Math.max(24, hw - 20);
  return {
    defs: lin(`${uid}-scrf`, cx - hw, y - 20, cx + hw, y + 60, [[0, palette[0]], [1, palette[1]]]),
    svg:
      `<rect x="${f(cx + 18)}" y="${f(y + 14)}" width="40" height="68" rx="18" transform="rotate(-8 ${cx + 38} ${f(y + 48)})" fill="${palette[1]}"/>` +
      `<path d="M${f(cx - sx)} ${f(y + 2)} Q${cx} ${f(y + 24)} ${f(cx + sx)} ${f(y + 2)}" fill="none" stroke="url(#${uid}-scrf)" stroke-width="40" stroke-linecap="round"/>` +
      `<path d="M${f(cx - sx + 10)} ${f(y - 5)} Q${cx} ${f(y + 17)} ${f(cx + sx - 10)} ${f(y - 5)}" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" opacity="0.28"/>`,
  };
}

function drawProp(uid, prop) {
  if (!prop) return { defs: '', svg: '' };
  if (prop === 'laptop') {
    return {
      defs: lin(`${uid}-lp`, 156, 324, 356, 434, [[0, '#E2E8F0'], [1, '#94A3B8']]),
      svg:
        `<g transform="translate(0 16)">` +
        `<rect x="138" y="408" width="236" height="22" rx="11" fill="#475569"/>` +
        `<rect x="150" y="302" width="212" height="122" rx="18" fill="url(#${uid}-lp)" stroke="#CBD5E1" stroke-width="3"/>` +
        `<circle cx="256" cy="362" r="24" fill="#0F172A" opacity="0.16"/>` +
        `<path d="M256 346 L270 370 L242 370 Z" fill="#6BC4F6"/>` +
        `<path d="M256 346 L270 370 L256 370 Z" fill="#7BE3C4"/>` +
        `</g>`,
    };
  }
  if (prop === 'coffee') {
    return {
      defs: '',
      svg:
        `<g>` +
        `<path d="M244 345 Q239 337 245 330 M268 344 Q263 336 269 329" fill="none" stroke="#7BE3C4" stroke-width="5" stroke-linecap="round" opacity="0.9"/>` +
        `<path d="M292 370 H308 C320 370 320 402 308 402 H292" fill="none" stroke="#6366F1" stroke-width="10" stroke-linecap="round"/>` +
        `<rect x="216" y="356" width="80" height="62" rx="18" fill="#6366F1"/>` +
        `<ellipse cx="256" cy="356" rx="40" ry="11" fill="#E0E7FF"/>` +
        `<ellipse cx="256" cy="356" rx="31" ry="6.5" fill="#92400E"/>` +
        `<circle cx="256" cy="390" r="12" fill="#FFFFFF" opacity="0.22"/>` +
        `</g>`,
    };
  }
  if (prop === 'boba') {
    return {
      defs: lin(`${uid}-bb`, 220, 326, 294, 424, [[0, '#F5D0FE'], [1, '#C084FC']]),
      svg:
        `<g>` +
        `<rect x="266" y="294" width="12" height="54" rx="6" transform="rotate(14 272 320)" fill="#38BDF8"/>` +
        `<path d="M216 334 H296 L286 420 C284 428 276 432 256 432 C236 432 228 428 226 420 Z" fill="url(#${uid}-bb)"/>` +
        `<ellipse cx="256" cy="334" rx="42" ry="11" fill="#F8FAFC"/>` +
        `<circle cx="238" cy="408" r="8" fill="#1E293B"/>` +
        `<circle cx="256" cy="414" r="8" fill="#1E293B"/>` +
        `<circle cx="274" cy="406" r="8" fill="#1E293B"/>` +
        `</g>`,
    };
  }
  if (prop === 'gamepad') {
    return {
      defs: '',
      svg:
        `<g>` +
        `<rect x="174" y="356" width="164" height="66" rx="32" fill="#1E293B" stroke="#6BC4F6" stroke-width="4"/>` +
        `<path d="M212 375 V403 M198 389 H226" stroke="#94A3B8" stroke-width="8" stroke-linecap="round"/>` +
        `<circle cx="298" cy="378" r="7" fill="#FB7185"/>` +
        `<circle cx="314" cy="390" r="7" fill="#6BC4F6"/>` +
        `<circle cx="282" cy="390" r="7" fill="#7BE3C4"/>` +
        `<circle cx="298" cy="402" r="7" fill="#FDE047"/>` +
        `</g>`,
    };
  }
  if (prop === 'bamboo') {
    return {
      defs: '',
      svg:
        `<g transform="rotate(18 336 330)">` +
        `<rect x="322" y="252" width="26" height="162" rx="10" fill="#22C55E"/>` +
        `<rect x="318" y="302" width="34" height="8" rx="4" fill="#86EFAC"/>` +
        `<rect x="318" y="354" width="34" height="8" rx="4" fill="#86EFAC"/>` +
        `<ellipse cx="300" cy="284" rx="24" ry="10" transform="rotate(-28 300 284)" fill="#4ADE80"/>` +
        `<ellipse cx="366" cy="332" rx="22" ry="9" transform="rotate(24 366 332)" fill="#4ADE80"/>` +
        `</g>`,
    };
  }
  if (prop === 'carrot') {
    return {
      defs: lin(`${uid}-cr2`, 220, 326, 290, 428, [[0, '#FB923C'], [1, '#EA580C']]),
      svg:
        `<g transform="rotate(18 256 378)">` +
        `<ellipse cx="244" cy="316" rx="12" ry="26" transform="rotate(-18 244 316)" fill="#34D399"/>` +
        `<ellipse cx="268" cy="316" rx="12" ry="26" transform="rotate(18 268 316)" fill="#22C55E"/>` +
        `<path d="M224 334 C224 322 288 322 288 334 L264 432 C260 442 252 442 248 432 Z" fill="url(#${uid}-cr2)"/>` +
        `<path d="M240 360 H266 M244 388 H264" stroke="#FED7AA" stroke-width="5" stroke-linecap="round"/>` +
        `</g>`,
    };
  }
  if (prop === 'star') {
    return {
      defs: lin(`${uid}-st`, 212, 340, 300, 430, [[0, '#FEF08A'], [1, '#F59E0B']]),
      svg:
        `<path d="M256 338 L271 370 L306 375 L280 400 L287 434 L256 418 L225 434 L232 400 L206 375 L241 370 Z" fill="url(#${uid}-st)" stroke="#FDE047" stroke-width="4" stroke-linejoin="round"/>`,
    };
  }
  if (prop === 'heart') {
    return {
      defs: lin(`${uid}-ht`, 214, 336, 298, 422, [[0, '#FB7185'], [1, '#E11D48']]),
      svg:
        `<path d="M256 420 C210 388 198 362 206 342 C214 326 240 326 256 346 C272 326 298 326 306 342 C314 362 302 388 256 420 Z" fill="url(#${uid}-ht)"/>`,
    };
  }
  if (prop === 'fish') {
    return {
      defs: '',
      svg:
        `<g transform="translate(0 12)">` +
        `<path d="M294 374 L322 354 V394 Z" fill="#38BDF8"/>` +
        `<ellipse cx="248" cy="374" rx="50" ry="26" fill="#6BC4F6"/>` +
        `<circle cx="222" cy="368" r="6" fill="#0F172A"/>` +
        `<circle cx="220" cy="366" r="2" fill="#FFFFFF"/>` +
        `</g>`,
    };
  }
  if (prop === 'book') {
    return {
      defs: '',
      svg:
        `<g>` +
        `<path d="M174 344 Q215 332 256 348 Q297 332 338 344 V420 Q297 408 256 422 Q215 408 174 420 Z" fill="#4F46E5"/>` +
        `<path d="M184 350 Q220 340 256 354 Q292 340 328 350 V410 Q292 400 256 414 Q220 400 184 410 Z" fill="#F8FAFC"/>` +
        `<path d="M256 352 V414" stroke="#CBD5E1" stroke-width="4"/>` +
        `<rect x="276" y="346" width="12" height="36" rx="2" fill="#F59E0B"/>` +
        `</g>`,
    };
  }
  if (prop === 'wand') {
    return {
      defs: '',
      svg:
        `<g>` +
        `<path d="M352 306 L312 418" stroke="#F59E0B" stroke-width="11" stroke-linecap="round"/>` +
        `${sparkle(354, 292, 26, '#7BE3C4')}` +
        `${sparkle(354, 292, 13, '#FFFFFF')}` +
        `</g>`,
    };
  }
  return { defs: '', svg: '' };
}

/* ============================================================================
 * 9 Animal Species Base Builders (circle safe-zone r <= 214 around 256,256)
 * ============================================================================ */

function buildCat(spec) {
  const { id, eyeStyle, hat, prop, furStops = ['#FDE68A', '#F59E0B'], earDark = '#F59E0B', helmet } = spec;
  let defs = lin(`${id}-f`, 170, 150, 340, 390, [[0, furStops[0]], [1, furStops[1]]]);
  const hw = drawHeadWear(id, hat, 174, 118);
  const pr = drawProp(id, prop);
  const sc = spec.scarf ? drawScarf(id, 354, 156, spec.scarf) : { defs: '', svg: '' };
  defs += hw.defs + pr.defs + sc.defs;

  let helmetBack = '';
  let helmetFront = '';
  if (helmet) {
    defs +=
      lin(`${id}-hd`, 110, 90, 400, 420, [[0, '#38BDF8', 0.28], [0.6, '#1E3A5F', 0.72], [1, '#0F172A', 0.88]]) +
      lin(`${id}-hr`, 100, 90, 412, 420, [[0, '#7DD3FC'], [0.5, '#7BE3C4'], [1, '#A78BFA']]) +
      lin(`${id}-hc`, 150, 390, 362, 435, [[0, '#6BC4F6'], [0.5, '#7BE3C4'], [1, '#4472DF']]);
    helmetBack = `<circle cx="256" cy="256" r="168" fill="url(#${id}-hd)"/>`;
    helmetFront =
      `<circle cx="256" cy="256" r="168" fill="none" stroke="url(#${id}-hr)" stroke-width="14"/>` +
      `<rect x="148" y="390" width="216" height="44" rx="22" fill="url(#${id}-hc)"/>` +
      `<circle cx="256" cy="412" r="10" fill="#0F172A" opacity="0.72"/><circle cx="256" cy="412" r="5" fill="#FDE047"/>`;
  }

  const head = `
    ${helmetBack}
    ${hw.back}
    <!-- Tail -->
    <path d="M174 402 C122 410 108 380 130 358" fill="none" stroke="${earDark}" stroke-width="24" stroke-linecap="round"/>
    <!-- Body -->
    <ellipse cx="256" cy="390" rx="94" ry="58" fill="${earDark}"/>
    ${spec.tux ? `<ellipse cx="256" cy="398" rx="52" ry="44" fill="#F8FAFC"/>` : ''}
    <!-- Ears -->
    <path d="M148 238 L154 146 Q158 128 176 140 L226 184 Z" fill="${earDark}"/>
    <path d="M364 238 L358 146 Q354 128 336 140 L286 184 Z" fill="${earDark}"/>
    <path d="M166 220 L170 164 L208 194 Z" fill="#FDA4AF"/>
    <path d="M346 220 L342 164 L304 194 Z" fill="#FDA4AF"/>
    <!-- Head -->
    <ellipse cx="256" cy="272" rx="116" ry="94" fill="url(#${id}-f)"/>
    <rect x="249" y="182" width="14" height="24" rx="7" fill="#0F172A" opacity="0.18"/>
    <rect x="226" y="188" width="11" height="19" rx="5.5" fill="#0F172A" opacity="0.14"/>
    <rect x="275" y="188" width="11" height="19" rx="5.5" fill="#0F172A" opacity="0.14"/>
    ${drawCheeks(182, 294 + 36, 294)}
    ${drawEyes(id, eyeStyle, 206, 306, 262, 16)}
    <path d="M248 284 L264 284 L256 294 Z" fill="#FB7185"/>
    <path d="M236 300 Q246 310 256 298 Q266 310 276 300" fill="none" stroke="#0F172A" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M126 274 L162 280 M124 298 L160 295" stroke="#0F172A" stroke-opacity="0.4" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M386 274 L350 280 M388 298 L352 295" stroke="#0F172A" stroke-opacity="0.4" stroke-width="5.5" stroke-linecap="round"/>
    ${sc.svg}
    ${hw.front}
    ${pr.svg}
    ${helmetFront}
    ${spec.zzz ? drawZzz(344, 146) : ''}
    ${spec.note ? sparkle(390, 140, 14, '#7BE3C4') : ''}
  `;
  return wrapSvg(defs, head);
}

function buildAxolotl(spec) {
  const { id, eyeStyle, hat, prop, headStops, gillStops, bodyFill } = spec;
  let defs =
    lin(`${id}-gl`, 70, 160, 170, 320, [[0, gillStops[0]], [1, gillStops[1]]]) +
    lin(`${id}-hd`, 150, 130, 360, 380, [[0, headStops[0]], [1, headStops[1]]]);
  const hw = drawHeadWear(id, hat, 134, 128);
  const pr = drawProp(id, prop);
  defs += hw.defs + pr.defs;

  const body = `
    ${hw.back}
    <g fill="url(#${id}-gl)">
      <rect x="64" y="182" width="94" height="30" rx="15" transform="rotate(18 111 197)"/>
      <rect x="52" y="236" width="100" height="32" rx="16" transform="rotate(2 102 252)"/>
      <rect x="66" y="290" width="92" height="30" rx="15" transform="rotate(-16 112 305)"/>
      <rect x="354" y="182" width="94" height="30" rx="15" transform="rotate(-18 401 197)"/>
      <rect x="360" y="236" width="100" height="32" rx="16" transform="rotate(-2 410 252)"/>
      <rect x="354" y="290" width="92" height="30" rx="15" transform="rotate(16 400 305)"/>
    </g>
    <path d="M312 376 C392 384 426 340 400 314 C380 296 362 332 326 344 Z" fill="${headStops[1]}"/>
    <ellipse cx="256" cy="378" rx="90" ry="62" fill="${bodyFill}"/>
    <ellipse cx="256" cy="382" rx="58" ry="44" fill="${headStops[0]}" opacity="0.75"/>
    <ellipse cx="164" cy="368" rx="28" ry="20" transform="rotate(-24 164 368)" fill="${headStops[1]}"/>
    <ellipse cx="348" cy="368" rx="28" ry="20" transform="rotate(24 348 368)" fill="${headStops[1]}"/>
    <ellipse cx="256" cy="242" rx="132" ry="104" fill="url(#${id}-hd)"/>
    ${drawCheeks(166, 346, 272, gillStops[0], 0.35)}
    ${drawEyes(id, eyeStyle, 184, 328, 236, 20)}
    <path d="M220 264 Q256 290 292 264" fill="none" stroke="#0F172A" stroke-width="8" stroke-linecap="round"/>
    ${hw.front}
    ${pr.svg}
    <circle cx="176" cy="104" r="13" fill="#7DD3FC" opacity="0.75"/>
    <circle cx="344" cy="96" r="10" fill="#7BE3C4" opacity="0.78"/>
  `;
  return wrapSvg(defs, body);
}

function buildFox(spec) {
  const { id, eyeStyle, hat, prop, furStops, earOuter, cheekColor = '#FFFBEB' } = spec;
  let defs = lin(`${id}-f`, 160, 140, 350, 390, [[0, furStops[0]], [1, furStops[1]]]);
  const hw = drawHeadWear(id, hat, 152, 122);
  const pr = drawProp(id, prop);
  const sc = spec.scarf ? drawScarf(id, 356, 154, spec.scarf) : { defs: '', svg: '' };
  defs += hw.defs + pr.defs + sc.defs;

  const body = `
    ${hw.back}
    <!-- Fluffy tail peek -->
    <path d="M310 400 C398 398 430 330 392 292 C356 292 340 342 308 370 Z" fill="${furStops[1]}"/>
    <path d="M392 292 C412 312 408 342 382 350 C372 326 376 306 392 292 Z" fill="${cheekColor}"/>
    <!-- Pointy ears -->
    <path d="M138 242 L134 114 Q138 98 158 112 L226 178 Z" fill="${earOuter}"/>
    <path d="M374 242 L378 114 Q374 98 354 112 L286 178 Z" fill="${earOuter}"/>
    <path d="M156 218 L154 138 L210 184 Z" fill="#FED7AA"/>
    <path d="M356 218 L358 138 L302 184 Z" fill="#FED7AA"/>
    <!-- Body -->
    <ellipse cx="256" cy="390" rx="88" ry="56" fill="${furStops[1]}"/>
    <ellipse cx="256" cy="400" rx="52" ry="42" fill="${cheekColor}"/>
    <!-- Fox face diamond-oval + white cheek tufts -->
    <ellipse cx="256" cy="264" rx="126" ry="96" fill="url(#${id}-f)"/>
    <path d="M130 264 Q188 260 256 352 Q324 260 382 264 Q366 352 256 364 Q146 352 130 264 Z" fill="${cheekColor}"/>
    ${drawCheeks(174, 338, 294, '#FB7185', 0.4)}
    ${drawEyes(id, eyeStyle, 202, 310, 250, 16)}
    <ellipse cx="256" cy="288" rx="14" ry="10" fill="#0F172A"/>
    <path d="M238 308 Q256 322 274 308" fill="none" stroke="#0F172A" stroke-width="6.5" stroke-linecap="round"/>
    ${sc.svg}
    ${hw.front}
    ${pr.svg}
  `;
  return wrapSvg(defs, body);
}

function buildFrog(spec) {
  const { id, eyeStyle, hat, prop, bodyStops = ['#4ADE80', '#16A34A'] } = spec;
  let defs = lin(`${id}-b`, 140, 140, 360, 410, [[0, bodyStops[0]], [1, bodyStops[1]]]);
  const hw = drawHeadWear(id, hat, 134, 84);
  const pr = drawProp(id, prop);
  const sc = spec.scarf ? drawScarf(id, 356, 172, spec.scarf) : { defs: '', svg: '' };
  defs += hw.defs + pr.defs + sc.defs;

  const body = `
    ${hw.back}
    <!-- Plump Frog Torso -->
    <ellipse cx="256" cy="378" rx="110" ry="66" fill="url(#${id}-b)"/>
    <ellipse cx="256" cy="388" rx="76" ry="48" fill="#ECFDF5"/>
    <!-- Top Frog Eye Domes -->
    <circle cx="174" cy="194" r="44" fill="${bodyStops[0]}"/>
    <circle cx="338" cy="194" r="44" fill="${bodyStops[0]}"/>
    <circle cx="174" cy="194" r="30" fill="#FFFFFF"/>
    <circle cx="338" cy="194" r="30" fill="#FFFFFF"/>
    <!-- Wide Happy Head -->
    <ellipse cx="256" cy="276" rx="142" ry="86" fill="url(#${id}-b)"/>
    <ellipse cx="256" cy="304" rx="112" ry="48" fill="#BBF7D0" opacity="0.45"/>
    ${drawCheeks(160, 352, 284, '#FB7185', 0.45)}
    ${drawEyes(id, eyeStyle, 174, 338, 194, 17)}
    <path d="M188 276 Q256 326 324 276" fill="none" stroke="#0F172A" stroke-width="8" stroke-linecap="round"/>
    <circle cx="238" cy="260" r="4" fill="#0F172A" opacity="0.45"/>
    <circle cx="274" cy="260" r="4" fill="#0F172A" opacity="0.45"/>
    ${sc.svg}
    ${hw.front}
    ${pr.svg}
  `;
  return wrapSvg(defs, `<g transform="translate(0 -14)">${body}</g>`);
}

function buildPanda(spec) {
  const { id, eyeStyle, hat, prop, redPanda } = spec;
  const fur = redPanda ? ['#FB923C', '#C2410C'] : ['#FFFFFF', '#E2E8F0'];
  const patch = redPanda ? '#7C2D12' : '#1E293B';
  const muz = redPanda ? '#FFFBEB' : '#FFFFFF';
  let defs = lin(`${id}-f`, 140, 140, 360, 390, [[0, fur[0]], [1, fur[1]]]);
  const hw = drawHeadWear(id, hat, 152, 128);
  const pr = drawProp(id, prop);
  const sc = spec.scarf ? drawScarf(id, 356, 166, spec.scarf) : { defs: '', svg: '' };
  defs += hw.defs + pr.defs + sc.defs;

  const body = `
    ${hw.back}
    <!-- Round Ears -->
    <circle cx="152" cy="158" r="42" fill="${patch}"/>
    <circle cx="360" cy="158" r="42" fill="${patch}"/>
    <circle cx="152" cy="158" r="20" fill="${redPanda ? '#FED7AA' : '#475569'}" opacity="0.55"/>
    <circle cx="360" cy="158" r="20" fill="${redPanda ? '#FED7AA' : '#475569'}" opacity="0.55"/>
    <!-- Body -->
    <ellipse cx="256" cy="390" rx="98" ry="56" fill="${patch}"/>
    <ellipse cx="256" cy="398" rx="64" ry="44" fill="${muz}"/>
    <!-- Head -->
    <ellipse cx="256" cy="264" rx="134" ry="104" fill="url(#${id}-f)"/>
    <!-- Eye Patches / Red Panda Brows -->
    <ellipse cx="198" cy="256" rx="34" ry="40" transform="rotate(18 198 256)" fill="${patch}"/>
    <ellipse cx="314" cy="256" rx="34" ry="40" transform="rotate(-18 314 256)" fill="${patch}"/>
    ${redPanda ? `<ellipse cx="206" cy="212" rx="16" ry="8" fill="#FFFBEB"/><ellipse cx="306" cy="212" rx="16" ry="8" fill="#FFFBEB"/>` : ''}
    <!-- Muzzle -->
    <ellipse cx="256" cy="300" rx="52" ry="34" fill="${muz}"/>
    ${
      redPanda
        ? drawEyes(id, eyeStyle, 200, 312, 252, 14, '#0F172A')
        : eyeStyle === 'normal'
          ? `<circle cx="200" cy="252" r="15.5" fill="#FFFFFF"/><circle cx="312" cy="252" r="15.5" fill="#FFFFFF"/>` +
            drawEyes(id, 'normal', 200, 312, 252, 10.5, '#0F172A')
          : eyeStyle === 'wink'
            ? `<circle cx="200" cy="252" r="15.5" fill="#FFFFFF"/>` +
              `<circle cx="200" cy="252" r="10.5" fill="#0F172A"/>` +
              `<circle cx="196.4" cy="248.4" r="3.6" fill="#FFFFFF"/>` +
              `<circle cx="202.9" cy="254.9" r="1.5" fill="#FFFFFF" opacity="0.7"/>` +
              `<path d="M294 256 Q312 234 330 256" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/>`
            : drawEyes(id, eyeStyle, 200, 312, 252, 14, '#FFFFFF')
    }
    <ellipse cx="256" cy="288" rx="14" ry="10" fill="#0F172A"/>
    <path d="M238 308 Q247 316 256 306 Q265 316 274 308" fill="none" stroke="#0F172A" stroke-width="6.5" stroke-linecap="round"/>
    ${drawCheeks(162, 350, 290, '#FB7185', 0.45)}
    ${sc.svg}
    ${hw.front}
    ${pr.svg}
    ${spec.zzz ? drawZzz(344, 138) : ''}
  `;
  return wrapSvg(defs, body);
}

function buildPenguin(spec) {
  const { id, eyeStyle, hat, prop, plumage = ['#334155', '#0F172A'] } = spec;
  let defs = lin(`${id}-p`, 140, 110, 360, 420, [[0, plumage[0]], [1, plumage[1]]]);
  const hw = drawHeadWear(id, hat, 118, 112);
  const pr = drawProp(id, prop);
  const sc = spec.scarf ? drawScarf(id, 304, 182, spec.scarf) : { defs: '', svg: '' };
  defs += hw.defs + pr.defs + sc.defs;

  const body = `
    ${hw.back}
    <!-- Webbed orange feet -->
    <ellipse cx="202" cy="432" rx="34" ry="16" fill="#F59E0B"/>
    <ellipse cx="310" cy="432" rx="34" ry="16" fill="#F59E0B"/>
    <!-- Flippers -->
    <ellipse cx="118" cy="316" rx="28" ry="68" transform="rotate(24 118 316)" fill="${plumage[1]}"/>
    <ellipse cx="394" cy="316" rx="28" ry="68" transform="rotate(-24 394 316)" fill="${plumage[1]}"/>
    <!-- Rounded Egg Body -->
    <ellipse cx="256" cy="284" rx="132" ry="152" fill="url(#${id}-p)"/>
    <!-- White Face & Belly Heart Shield -->
    <ellipse cx="256" cy="322" rx="94" ry="104" fill="#F8FAFC"/>
    <circle cx="212" cy="212" r="46" fill="#F8FAFC"/>
    <circle cx="300" cy="212" r="46" fill="#F8FAFC"/>
    ${drawCheeks(176, 336, 240, '#FB7185', 0.45)}
    ${drawEyes(id, eyeStyle, 206, 306, 210, 16)}
    <!-- Golden Beak -->
    <path d="M234 228 Q256 218 278 228 L256 254 Z" fill="#FBBF24" stroke="#D97706" stroke-width="3" stroke-linejoin="round"/>
    ${sc.svg}
    ${hw.front}
    ${pr.svg}
    ${spec.note ? sparkle(392, 134, 14, '#6BC4F6') : ''}
  `;
  return wrapSvg(defs, body);
}

function buildBunny(spec) {
  const { id, eyeStyle, hat, prop, furStops = ['#FFF1F2', '#FBCFE8'], earLop, helmet } = spec;
  let defs = lin(`${id}-bn`, 150, 140, 350, 400, [[0, furStops[0]], [1, furStops[1]]]);
  const hw = drawHeadWear(id, hat, 178, 114);
  const pr = drawProp(id, prop);
  defs += hw.defs + pr.defs;

  let helmetBack = '';
  let helmetFront = '';
  if (helmet) {
    defs +=
      lin(`${id}-hd`, 110, 90, 400, 420, [[0, '#818CF8', 0.28], [0.6, '#1E1B4B', 0.72], [1, '#0F172A', 0.88]]) +
      lin(`${id}-hr`, 100, 90, 412, 420, [[0, '#A5B4FC'], [0.5, '#7BE3C4'], [1, '#F472B6']]);
    helmetBack = `<circle cx="256" cy="256" r="168" fill="url(#${id}-hd)"/>`;
    helmetFront =
      `<circle cx="256" cy="256" r="168" fill="none" stroke="url(#${id}-hr)" stroke-width="14"/>` +
      `<rect x="148" y="390" width="216" height="44" rx="22" fill="url(#${id}-hr)"/>` +
      `<circle cx="256" cy="412" r="8" fill="#0F172A"/>`;
  }

  const ears = earLop
    ? `<path d="M178 214 C146 208 112 234 100 286 C96 326 134 342 154 316 C164 302 162 272 174 242 Z" fill="${furStops[1]}"/>` +
      `<path d="M334 214 C366 208 400 234 412 286 C416 326 378 342 358 316 C348 302 350 272 338 242 Z" fill="${furStops[1]}"/>` +
      `<path d="M144 240 C122 246 112 274 114 302 C116 322 136 326 146 310 C152 298 150 268 144 240 Z" fill="#FDA4AF"/>` +
      `<path d="M368 240 C390 246 400 274 398 302 C396 322 376 326 366 310 C360 298 362 268 368 240 Z" fill="#FDA4AF"/>`
    : helmet
      ? `<ellipse cx="212" cy="166" rx="26" ry="52" transform="rotate(-10 212 166)" fill="${furStops[1]}"/>` +
        `<ellipse cx="300" cy="166" rx="26" ry="52" transform="rotate(10 300 166)" fill="${furStops[1]}"/>` +
        `<ellipse cx="212" cy="168" rx="13" ry="34" transform="rotate(-10 212 168)" fill="#FDA4AF"/>` +
        `<ellipse cx="300" cy="168" rx="13" ry="34" transform="rotate(10 300 168)" fill="#FDA4AF"/>`
      : `<ellipse cx="204" cy="146" rx="28" ry="68" transform="rotate(-12 204 146)" fill="${furStops[1]}"/>` +
        `<ellipse cx="308" cy="146" rx="28" ry="68" transform="rotate(12 308 146)" fill="${furStops[1]}"/>` +
        `<ellipse cx="204" cy="148" rx="14" ry="46" transform="rotate(-12 204 148)" fill="#FDA4AF"/>` +
        `<ellipse cx="308" cy="148" rx="14" ry="46" transform="rotate(12 308 148)" fill="#FDA4AF"/>`;

  const body = `
    ${helmetBack}
    ${hw.back}
    ${ears}
    <ellipse cx="256" cy="390" rx="88" ry="56" fill="${furStops[1]}"/>
    <ellipse cx="256" cy="398" rx="52" ry="42" fill="#FFFFFF" opacity="0.65"/>
    <ellipse cx="256" cy="276" rx="118" ry="92" fill="url(#${id}-bn)"/>
    ${drawCheeks(182, 330, 296, '#FB7185', 0.45)}
    ${drawEyes(id, eyeStyle, 206, 306, 266, 16)}
    <path d="M248 286 L264 286 L256 296 Z" fill="#FB7185"/>
    <path d="M240 304 Q248 312 256 302 Q264 312 272 304" fill="none" stroke="#0F172A" stroke-width="6" stroke-linecap="round"/>
    ${hw.front}
    ${pr.svg}
    ${helmetFront}
  `;
  return wrapSvg(defs, earLop ? `<g transform="translate(0 -34)">${body}</g>` : body);
}

function buildShiba(spec) {
  const { id, eyeStyle, hat, prop, furStops = ['#FBBF24', '#EA580C'] } = spec;
  let defs = lin(`${id}-sh`, 150, 140, 360, 400, [[0, furStops[0]], [1, furStops[1]]]);
  const hw = drawHeadWear(id, hat, 160, 120);
  const pr = drawProp(id, prop);
  const sc = spec.scarf ? drawScarf(id, 356, 162, spec.scarf) : { defs: '', svg: '' };
  defs += hw.defs + pr.defs + sc.defs;

  const body = `
    ${hw.back}
    <!-- Fluffy Curled Tail -->
    <path d="M312 396 C382 398 418 340 384 302 C356 302 344 342 316 368 Z" fill="${furStops[0]}"/>
    <path d="M384 302 C400 318 398 340 374 348 C366 328 370 314 384 302 Z" fill="#FEF3C7"/>
    <!-- Body -->
    <ellipse cx="256" cy="388" rx="92" ry="56" fill="${furStops[1]}"/>
    <ellipse cx="256" cy="398" rx="58" ry="44" fill="#FFFBEB"/>
    <!-- Shiba Perky Ears -->
    <path d="M148 228 L150 132 Q154 114 174 128 L224 178 Z" fill="${furStops[1]}"/>
    <path d="M364 228 L362 132 Q358 114 338 128 L288 178 Z" fill="${furStops[1]}"/>
    <path d="M164 212 L166 150 L208 184 Z" fill="#FED7AA"/>
    <path d="M348 212 L346 150 L304 184 Z" fill="#FED7AA"/>
    <!-- Chubby Face & Cream Cheek Mask -->
    <ellipse cx="256" cy="268" rx="126" ry="96" fill="url(#${id}-sh)"/>
    <path d="M134 274 C166 254 218 256 256 266 C294 256 346 254 378 274 C368 346 318 364 256 364 C194 364 144 346 134 274 Z" fill="#FFFBEB"/>
    <!-- Cute Uramaki Eyebrow Spots -->
    <ellipse cx="204" cy="214" rx="16" ry="9" fill="#FEF3C7"/>
    <ellipse cx="308" cy="214" rx="16" ry="9" fill="#FEF3C7"/>
    ${drawCheeks(174, 338, 294, '#FB7185', 0.45)}
    ${drawEyes(id, eyeStyle, 202, 310, 248, 16)}
    <ellipse cx="256" cy="284" rx="15" ry="11" fill="#0F172A"/>
    <path d="M236 304 Q246 314 256 302 Q266 314 276 304" fill="none" stroke="#0F172A" stroke-width="6.5" stroke-linecap="round"/>
    ${sc.svg}
    ${hw.front}
    ${pr.svg}
  `;
  return wrapSvg(defs, body);
}

function buildOwl(spec) {
  const { id, eyeStyle, hat, prop, bodyStops = ['#6366F1', '#312E81'], bellyColor = '#E0E7FF' } = spec;
  let defs = lin(`${id}-ow`, 140, 120, 360, 420, [[0, bodyStops[0]], [1, bodyStops[1]]]);
  const hw = drawHeadWear(id, hat, 134, 118);
  const pr = drawProp(id, prop);
  defs += hw.defs + pr.defs;

  const body = `
    ${hw.back}
    <!-- Little Talon Feet -->
    <path d="M204 426 L192 440 M204 426 L204 444 M204 426 L216 440" stroke="#F59E0B" stroke-width="8" stroke-linecap="round"/>
    <path d="M308 426 L296 440 M308 426 L308 444 M308 426 L320 440" stroke="#F59E0B" stroke-width="8" stroke-linecap="round"/>
    <!-- Feathered Ear Tufts -->
    <path d="M138 192 L120 122 L192 152 Z" fill="${bodyStops[0]}"/>
    <path d="M374 192 L392 122 L320 152 Z" fill="${bodyStops[0]}"/>
    <!-- Round Plumage Body -->
    <ellipse cx="256" cy="284" rx="134" ry="148" fill="url(#${id}-ow)"/>
    <!-- Side Wing Folds -->
    <ellipse cx="132" cy="316" rx="28" ry="68" transform="rotate(14 132 316)" fill="${bodyStops[1]}"/>
    <ellipse cx="380" cy="316" rx="28" ry="68" transform="rotate(-14 380 316)" fill="${bodyStops[1]}"/>
    <!-- Belly & Chest Scallops -->
    <ellipse cx="256" cy="338" rx="84" ry="86" fill="${bellyColor}"/>
    ${
      prop
        ? `<path d="M214 302 Q228 314 242 302 M242 302 Q256 314 270 302 M270 302 Q284 314 298 302" fill="none" stroke="${bodyStops[0]}" stroke-width="5" stroke-linecap="round" opacity="0.45"/>`
        : `<path d="M214 328 Q228 342 242 328 M242 328 Q256 342 270 328 M270 328 Q284 342 298 328" fill="none" stroke="${bodyStops[0]}" stroke-width="5.5" stroke-linecap="round" opacity="0.45"/>` +
          `<path d="M226 356 Q241 368 256 356 M256 356 Q271 368 286 356" fill="none" stroke="${bodyStops[0]}" stroke-width="5.5" stroke-linecap="round" opacity="0.45"/>`
    }
    <!-- Overlapping Facial Disc -->
    <circle cx="204" cy="224" r="56" fill="${bellyColor}"/>
    <circle cx="308" cy="224" r="56" fill="${bellyColor}"/>
    ${drawEyes(id, eyeStyle, 204, 308, 224, 21)}
    <!-- Golden Owl Beak -->
    <path d="M242 238 Q256 230 270 238 L256 266 Z" fill="#FBBF24" stroke="#D97706" stroke-width="3" stroke-linejoin="round"/>
    ${hw.front}
    ${pr.svg}
    ${spec.zzz ? drawZzz(348, 134) : ''}
  `;
  return wrapSvg(defs, body);
}

/* ============================================================================
 * 6 Robot Chassis Builders (`cyber-bot` inspired, 24 bots inside safe-zone r <= 214)
 * ============================================================================ */

function drawBotScreenFace(uid, expr, cx = 256, cy = 266, sw = 264, sh = 186, rx = 52, led = ['#6BC4F6', '#7BE3C4']) {
  const x = cx - sw * 0.5;
  const y = cy - sh * 0.5;
  const lx = cx - sw * 0.22;
  const rxPos = cx + sw * 0.22;
  const ey = cy - sh * 0.08;
  const my = cy + sh * 0.24;

  let defs =
    lin(`${uid}-scr`, x, y, x + sw, y + sh, [[0, '#1E293B'], [1, '#090D1A']]) +
    lin(`${uid}-ld`, lx - 20, ey - 20, rxPos + 20, ey + 30, [[0, led[0]], [1, led[1]]]) +
    lin(`${uid}-gl`, x, y, cx + 20, cy + 40, [[0, '#FFFFFF', 0.22], [1, '#FFFFFF', 0]]);

  let face = '';
  if (expr === 'love') {
    const heart = (hx, hy) =>
      `<path d="M${f(hx)} ${f(hy + 18)} C${f(hx - 24)} ${f(hy + 2)} ${f(hx - 24)} ${f(hy - 20)} ${f(hx)} ${f(hy - 6)} C${f(hx + 24)} ${f(hy - 20)} ${f(hx + 24)} ${f(hy + 2)} ${f(hx)} ${f(hy + 18)} Z" fill="#FB7185"/>`;
    face =
      heart(lx, ey) +
      heart(rxPos, ey) +
      `<path d="M${f(cx - 28)} ${f(my)} Q${cx} ${f(my + 22)} ${f(cx + 28)} ${f(my)}" fill="none" stroke="#FDA4AF" stroke-width="9" stroke-linecap="round"/>`;
  } else if (expr === 'happy') {
    face =
      `<path d="M${f(lx - 20)} ${f(ey + 6)} Q${f(lx)} ${f(ey - 22)} ${f(lx + 20)} ${f(ey + 6)}" fill="none" stroke="url(#${uid}-ld)" stroke-width="11" stroke-linecap="round"/>` +
      `<path d="M${f(rxPos - 20)} ${f(ey + 6)} Q${f(rxPos)} ${f(ey - 22)} ${f(rxPos + 20)} ${f(ey + 6)}" fill="none" stroke="url(#${uid}-ld)" stroke-width="11" stroke-linecap="round"/>` +
      `<path d="M${f(cx - 30)} ${f(my - 2)} Q${cx} ${f(my + 24)} ${f(cx + 30)} ${f(my - 2)}" fill="none" stroke="#F5C466" stroke-width="9.5" stroke-linecap="round"/>`;
  } else if (expr === 'wink') {
    face =
      `<rect x="${f(lx - 18)}" y="${f(ey - 26)}" width="36" height="52" rx="18" fill="url(#${uid}-ld)"/>` +
      `<circle cx="${f(lx - 6)}" cy="${f(ey - 12)}" r="7" fill="#FFFFFF" opacity="0.8"/>` +
      `<path d="M${f(rxPos - 20)} ${f(ey + 6)} Q${f(rxPos)} ${f(ey - 20)} ${f(rxPos + 20)} ${f(ey + 6)}" fill="none" stroke="url(#${uid}-ld)" stroke-width="11" stroke-linecap="round"/>` +
      `<path d="M${f(cx - 28)} ${f(my)} Q${cx} ${f(my + 20)} ${f(cx + 28)} ${f(my)}" fill="none" stroke="#F5C466" stroke-width="9" stroke-linecap="round"/>`;
  } else if (expr === 'sleepy') {
    face =
      `<path d="M${f(lx - 18)} ${f(ey - 4)} Q${f(lx)} ${f(ey + 16)} ${f(lx + 18)} ${f(ey - 4)}" fill="none" stroke="#A5B4FC" stroke-width="9" stroke-linecap="round"/>` +
      `<path d="M${f(rxPos - 18)} ${f(ey - 4)} Q${f(rxPos)} ${f(ey + 16)} ${f(rxPos + 18)} ${f(ey - 4)}" fill="none" stroke="#A5B4FC" stroke-width="9" stroke-linecap="round"/>` +
      `<line x1="${f(cx - 18)}" y1="${f(my + 4)}" x2="${f(cx + 18)}" y2="${f(my + 4)}" stroke="#7DD3FC" stroke-width="8" stroke-linecap="round"/>`;
  } else if (expr === 'eq') {
    const bars = [14, 28, 36, 28, 14];
    const barSvg = bars
      .map((bh, idx) => `<rect x="${f(cx - 44 + idx * 20)}" y="${f(my - bh * 0.5 + 4)}" width="11" height="${bh}" rx="5.5" fill="${idx % 2 === 0 ? led[0] : led[1]}"/>`)
      .join('');
    face =
      `<rect x="${f(lx - 18)}" y="${f(ey - 22)}" width="36" height="44" rx="18" fill="${led[0]}"/>` +
      `<rect x="${f(rxPos - 18)}" y="${f(ey - 22)}" width="36" height="44" rx="18" fill="${led[1]}"/>` +
      barSvg;
  } else if (expr === 'shades') {
    face =
      `<rect x="${f(x + 28)}" y="${f(ey - 22)}" width="${f(sw - 56)}" height="42" rx="21" fill="url(#${uid}-ld)"/>` +
      `<rect x="${f(x + 42)}" y="${f(ey - 12)}" width="${f(sw - 120)}" height="10" rx="5" fill="#FFFFFF" opacity="0.4"/>` +
      `<path d="M${f(cx - 26)} ${f(my + 2)} Q${cx} ${f(my + 20)} ${f(cx + 26)} ${f(my + 2)}" fill="none" stroke="#F5C466" stroke-width="9" stroke-linecap="round"/>`;
  } else if (expr === 'cyclops') {
    face =
      `<circle cx="${cx}" cy="${f(cy - 6)}" r="54" fill="#0F172A" stroke="url(#${uid}-ld)" stroke-width="10"/>` +
      `<circle cx="${cx}" cy="${f(cy - 6)}" r="30" fill="url(#${uid}-ld)"/>` +
      `<circle cx="${cx - 10}" cy="${f(cy - 18)}" r="10" fill="#FFFFFF" opacity="0.82"/>`;
  } else {
    // classic 'pill' cyber-bot eyes + amber smile + cheeks
    face =
      `<rect x="${f(lx - 19)}" y="${f(ey - 28)}" width="38" height="54" rx="19" fill="${led[0]}"/>` +
      `<rect x="${f(rxPos - 19)}" y="${f(ey - 28)}" width="38" height="54" rx="19" fill="${led[1]}"/>` +
      `<circle cx="${f(lx - 7)}" cy="${f(ey - 14)}" r="7.5" fill="#FFFFFF" opacity="0.8"/>` +
      `<circle cx="${f(rxPos - 7)}" cy="${f(ey - 14)}" r="7.5" fill="#FFFFFF" opacity="0.8"/>` +
      `<circle cx="${f(lx - 38)}" cy="${f(ey + 40)}" r="9" fill="#FB7185" opacity="0.65"/>` +
      `<circle cx="${f(rxPos + 38)}" cy="${f(ey + 40)}" r="9" fill="#FB7185" opacity="0.65"/>` +
      `<path d="M${f(cx - 28)} ${f(my)} Q${cx} ${f(my + 22)} ${f(cx + 28)} ${f(my)}" fill="none" stroke="#F5C466" stroke-width="9.5" stroke-linecap="round"/>`;
  }

  const gloss = `<path d="M${f(x + 6)} ${f(y + sh * 0.3)} C${f(x + 6)} ${f(y + 12)} ${f(x + 28)} ${f(y + 4)} ${f(x + 68)} ${f(y + 4)} L${f(x + sw * 0.56)} ${f(y + 4)} L${f(x + 32)} ${f(y + sh * 0.86)} C${f(x + 12)} ${f(y + sh * 0.78)} ${f(x + 6)} ${f(y + sh * 0.6)} ${f(x + 6)} ${f(y + sh * 0.3)} Z" fill="url(#${uid}-gl)"/>`;
  const svg = `<rect x="${f(x)}" y="${f(y)}" width="${f(sw)}" height="${f(sh)}" rx="${f(rx)}" fill="url(#${uid}-scr)"/>${face}${gloss}`;
  return { defs, svg };
}

function buildCyberBotModel(spec) {
  const { id, expr, chassis = ['#F1F5F9', '#94A3B8'], ear = ['#6BC4F6', '#4472DF'], orb = '#3ABA98', led, hat, prop } = spec;
  let defs =
    lin(`${id}-bd`, 110, 130, 402, 410, [[0, chassis[0]], [1, chassis[1]]]) +
    lin(`${id}-er`, 64, 200, 64, 330, [[0, ear[0]], [1, ear[1]]]);
  const scr = drawBotScreenFace(id, expr, 256, 268, 268, 184, 54, led);
  const hw = drawHeadWear(id, hat, 140, 148);
  const pr = drawProp(id, prop);
  defs += scr.defs + hw.defs + pr.defs;

  const ant = hat
    ? ''
    : `<rect x="248" y="106" width="16" height="44" rx="8" fill="#64748B"/>` +
      `<circle cx="256" cy="92" r="24" fill="${orb}"/>` +
      `<circle cx="248" cy="84" r="7" fill="#FFFFFF" opacity="0.55"/>`;

  const body = `
    ${hw.back}
    ${ant}
    <rect x="210" y="382" width="92" height="34" rx="14" fill="#64748B"/>
    <rect x="166" y="406" width="180" height="36" rx="18" fill="#475569"/>
    <rect x="184" y="416" width="144" height="9" rx="4.5" fill="${orb}" opacity="0.72"/>
    <rect x="64" y="210" width="44" height="108" rx="22" fill="url(#${id}-er)"/>
    <rect x="404" y="210" width="44" height="108" rx="22" fill="url(#${id}-er)"/>
    <rect x="92" y="144" width="328" height="248" rx="82" fill="url(#${id}-bd)"/>
    <rect x="98" y="150" width="316" height="236" rx="76" fill="none" stroke="#FFFFFF" stroke-opacity="0.6" stroke-width="4"/>
    ${scr.svg}
    ${hw.front}
    ${pr.svg}
    ${spec.heart ? sparkle(412, 134, 18, '#FB7185') : ''}
    ${spec.zzz ? drawZzz(348, 134) : ''}
  `;
  return wrapSvg(defs, body);
}

function buildNekoBotModel(spec) {
  const { id, expr, chassis = ['#F1F5F9', '#CBD5E1'], earGlow = ['#7BE3C4', '#38BDF8'], led, prop } = spec;
  let defs =
    lin(`${id}-bd`, 120, 150, 390, 410, [[0, chassis[0]], [1, chassis[1]]]) +
    lin(`${id}-eg`, 150, 100, 360, 200, [[0, earGlow[0]], [1, earGlow[1]]]);
  const scr = drawBotScreenFace(id, expr, 256, 274, 252, 174, 52, led);
  const pr = drawProp(id, prop);
  defs += scr.defs + pr.defs;

  const body = `
    <!-- Cyber Tail Wire -->
    <path d="M168 398 C108 398 92 362 118 342" fill="none" stroke="${earGlow[1]}" stroke-width="14" stroke-linecap="round"/>
    <circle cx="118" cy="342" r="12" fill="${earGlow[0]}"/>
    <!-- Stand -->
    <rect x="216" y="380" width="80" height="34" rx="14" fill="#64748B"/>
    <rect x="174" y="406" width="164" height="32" rx="16" fill="#475569"/>
    <!-- Holographic Metallic Cat Ears -->
    <path d="M126 220 L144 126 Q148 110 166 122 L218 172 Z" fill="url(#${id}-eg)"/>
    <path d="M386 220 L368 126 Q364 110 346 122 L294 172 Z" fill="url(#${id}-eg)"/>
    <path d="M150 198 L160 144 L200 182 Z" fill="#0F172A" opacity="0.65"/>
    <path d="M362 198 L352 144 L312 182 Z" fill="#0F172A" opacity="0.65"/>
    <!-- Chassis & Screen -->
    <rect x="102" y="156" width="308" height="236" rx="84" fill="url(#${id}-bd)"/>
    ${scr.svg}
    <!-- Glowing Whisker Strips -->
    <line x1="112" y1="268" x2="128" y2="270" stroke="${earGlow[0]}" stroke-width="6" stroke-linecap="round"/>
    <line x1="384" y1="270" x2="400" y2="268" stroke="${earGlow[0]}" stroke-width="6" stroke-linecap="round"/>
    ${pr.svg}
  `;
  return wrapSvg(defs, body);
}

function buildCrtBotModel(spec) {
  const { id, expr, chassis = ['#E2E8F0', '#94A3B8'], accent = '#38BDF8', led, hat, prop } = spec;
  let defs = lin(`${id}-bd`, 100, 140, 412, 390, [[0, chassis[0]], [1, chassis[1]]]);
  const scr = drawBotScreenFace(id, expr, 256, 258, 258, 174, 34, led);
  const hw = drawHeadWear(id, hat, 146, 152);
  const pr = drawProp(id, prop);
  defs += scr.defs + hw.defs + pr.defs;

  const rabbitAnt = hat
    ? ''
    : `<line x1="256" y1="152" x2="196" y2="96" stroke="#64748B" stroke-width="11" stroke-linecap="round"/>` +
      `<line x1="256" y1="152" x2="316" y2="96" stroke="#64748B" stroke-width="11" stroke-linecap="round"/>` +
      `<circle cx="196" cy="94" r="14" fill="${accent}"/><circle cx="316" cy="94" r="14" fill="#7BE3C4"/>`;

  const body = `
    ${hw.back}
    ${rabbitAnt}
    <!-- Monitor Pedestal Stand -->
    <rect x="218" y="384" width="76" height="30" rx="8" fill="#64748B"/>
    <path d="M168 416 C168 402 344 402 344 416 C344 428 168 428 168 416 Z" fill="#475569"/>
    <!-- Square-Bevel CRT Chassis -->
    <rect x="96" y="148" width="320" height="242" rx="46" fill="url(#${id}-bd)"/>
    <rect x="102" y="154" width="308" height="230" rx="40" fill="none" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="4"/>
    ${scr.svg}
    <!-- Power indicator button on bezel chin -->
    <circle cx="256" cy="366" r="8" fill="${accent}"/>
    <rect x="334" y="362" width="38" height="8" rx="4" fill="#64748B" opacity="0.55"/>
    ${hw.front}
    ${pr.svg}
  `;
  return wrapSvg(defs, body);
}

function buildAstroBotModel(spec) {
  const { id, expr, shell = ['#E0F2FE', '#64748B'], ring = ['#6BC4F6', '#A78BFA'], led, hat, halo } = spec;
  let defs =
    lin(`${id}-bd`, 120, 120, 390, 400, [[0, shell[0]], [1, shell[1]]]) +
    lin(`${id}-rg`, 90, 200, 420, 320, [[0, ring[0]], [1, ring[1]]]);
  const scr = drawBotScreenFace(id, expr, 256, 260, 226, 160, 74, led);
  const hw = drawHeadWear(id, hat, 114, 118);
  defs += scr.defs + hw.defs;

  const haloSvg = halo
    ? `<ellipse cx="256" cy="108" rx="82" ry="18" fill="none" stroke="#7BE3C4" stroke-width="11"/>`
    : '';
  const radarSvg = spec.radar
    ? `<path d="M352 160 A36 36 0 0 1 398 114" fill="none" stroke="#38BDF8" stroke-width="10" stroke-linecap="round"/>` +
      `<circle cx="384" cy="136" r="10" fill="#7BE3C4"/>`
    : '';

  const body = `
    ${hw.back}
    ${haloSvg}
    ${radarSvg}
    <!-- Floating side stabilizer pods -->
    <rect x="86" y="226" width="36" height="72" rx="18" fill="url(#${id}-rg)"/>
    <rect x="390" y="226" width="36" height="72" rx="18" fill="url(#${id}-rg)"/>
    ${spec.jet ? `<path d="M196 392 L176 446 L216 410 Z" fill="#F59E0B"/><path d="M316 392 L336 446 L296 410 Z" fill="#F59E0B"/>` : ''}
    <!-- Spherical EVA Pod -->
    <circle cx="256" cy="262" r="144" fill="url(#${id}-bd)"/>
    <circle cx="256" cy="262" r="138" fill="none" stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="4"/>
    ${scr.svg}
    ${hw.front}
    ${sparkle(114, 128, 12, '#FDE047')}
  `;
  return wrapSvg(defs, body);
}

function buildSproutBotModel(spec) {
  const { id, expr, chassis = ['#ECFDF5', '#94A3B8'], led, hat, prop } = spec;
  let defs = lin(`${id}-bd`, 120, 140, 390, 410, [[0, chassis[0]], [1, chassis[1]]]);
  const scr = drawBotScreenFace(id, expr, 256, 272, 248, 170, 56, led);
  const hw = drawHeadWear(id, hat, 148, 134);
  const pr = drawProp(id, prop);
  defs += scr.defs + hw.defs + pr.defs;

  const sprout = hat
    ? ''
    : `<path d="M256 154 V108" stroke="#16A34A" stroke-width="12" stroke-linecap="round"/>` +
      `<ellipse cx="222" cy="100" rx="34" ry="18" transform="rotate(-24 222 100)" fill="#4ADE80"/>` +
      `<ellipse cx="290" cy="100" rx="34" ry="18" transform="rotate(24 290 100)" fill="#22C55E"/>`;

  const body = `
    ${hw.back}
    ${sprout}
    <rect x="216" y="384" width="80" height="32" rx="14" fill="#64748B"/>
    <rect x="172" y="408" width="168" height="32" rx="16" fill="#475569"/>
    <rect x="106" y="150" width="300" height="242" rx="94" fill="url(#${id}-bd)"/>
    ${scr.svg}
    ${hw.front}
    ${pr.svg}
  `;
  return wrapSvg(defs, body);
}

function buildMusicBotModel(spec) {
  const { id, expr, chassis = ['#E0E7FF', '#64748B'], spk = ['#6BC4F6', '#6366F1'], led, hat, propeller } = spec;
  let defs =
    lin(`${id}-bd`, 120, 130, 390, 410, [[0, chassis[0]], [1, chassis[1]]]) +
    lin(`${id}-sp`, 60, 190, 450, 330, [[0, spk[0]], [1, spk[1]]]);
  const scr = drawBotScreenFace(id, expr, 256, 258, 254, 174, 48, led);
  const hw = drawHeadWear(id, hat, 138, 138);
  const sc = spec.scarf ? drawScarf(id, 388, 176, spec.scarf) : { defs: '', svg: '' };
  defs += scr.defs + hw.defs + sc.defs;

  const propCap = propeller
    ? `<rect x="249" y="106" width="14" height="34" rx="7" fill="#64748B"/>` +
      `<ellipse cx="222" cy="100" rx="36" ry="10" fill="#FB7185"/>` +
      `<ellipse cx="290" cy="100" rx="36" ry="10" fill="#38BDF8"/>` +
      `<circle cx="256" cy="100" r="12" fill="#FDE047"/>`
    : '';
  const prismCore = spec.prism
    ? `<circle cx="256" cy="410" r="26" fill="#0F172A"/>` +
      `<path d="M256 392 L272 420 L240 420 Z" fill="#6BC4F6"/>` +
      `<path d="M256 392 L272 420 L256 420 Z" fill="#7BE3C4"/>`
    : '';

  const body = `
    ${hw.back}
    ${propCap}
    <rect x="206" y="382" width="100" height="44" rx="18" fill="#475569"/>
    <!-- Big Studio Speaker Ears -->
    <rect x="62" y="188" width="48" height="136" rx="24" fill="url(#${id}-sp)"/>
    <rect x="402" y="188" width="48" height="136" rx="24" fill="url(#${id}-sp)"/>
    <circle cx="86" cy="236" r="10" fill="#0F172A" opacity="0.5"/>
    <circle cx="86" cy="276" r="12" fill="#0F172A" opacity="0.5"/>
    <circle cx="426" cy="236" r="10" fill="#0F172A" opacity="0.5"/>
    <circle cx="426" cy="276" r="12" fill="#0F172A" opacity="0.5"/>
    <!-- Head -->
    <rect x="102" y="138" width="308" height="244" rx="68" fill="url(#${id}-bd)"/>
    ${scr.svg}
    ${prismCore}
    ${sc.svg}
    ${hw.front}
    ${spec.note ? sparkle(404, 134, 16, '#7BE3C4') : ''}
  `;
  return wrapSvg(defs, body);
}

function buildMechBotModel(spec) {
  const { id, expr, armor = ['#CBD5E1', '#475569'], fin = ['#FDE047', '#F59E0B'], led, prop } = spec;
  let defs =
    lin(`${id}-mb0`, 110, 120, 400, 410, [[0, armor[0]], [1, armor[1]]]) +
    lin(`${id}-mb1`, 180, 76, 330, 180, [[0, fin[0]], [1, fin[1]]]);
  const scr = drawBotScreenFace(id, expr, 256, 272, 248, 166, 36, led);
  const pr = drawProp(id, prop);
  defs += scr.defs + pr.defs;

  const body = `
    <!-- Angled Side Armor Cheeks -->
    <polygon points="74,230 108,200 108,334 74,306" fill="${armor[1]}"/>
    <polygon points="438,230 404,200 404,334 438,306" fill="${armor[1]}"/>
    <!-- Chest Core Base -->
    <rect x="164" y="388" width="184" height="46" rx="18" fill="#334155"/>
    <polygon points="256,396 276,418 256,430 236,418" fill="${fin[0]}"/>
    <!-- Octagonal Mecha Helm -->
    <path d="M148 148 L364 148 L410 194 L410 342 L364 388 L148 388 L102 342 L102 194 Z" fill="url(#${id}-mb0)"/>
    <!-- Signature Mecha V-Fin Crest -->
    <path d="M256 154 L182 88 L204 146 L256 172 L308 146 L330 88 Z" fill="url(#${id}-mb1)"/>
    <circle cx="256" cy="156" r="14" fill="#38BDF8"/>
    ${scr.svg}
    ${pr.svg}
    ${spec.zzz ? drawZzz(338, 146) : ''}
  `;
  return wrapSvg(defs, body);
}

function buildDinoBotModel(spec) {
  const { id, expr, chassis = ['#99F6E4', '#0F766E'], ridge = ['#FDE047', '#F59E0B'], led, hat, prop } = spec;
  let defs =
    lin(`${id}-db0`, 120, 140, 390, 410, [[0, chassis[0]], [1, chassis[1]]]) +
    lin(`${id}-db1`, 170, 90, 340, 220, [[0, ridge[0]], [1, ridge[1]]]);
  const scr = drawBotScreenFace(id, expr, 256, 276, 250, 166, 52, led);
  const hw = drawHeadWear(id, hat, 146, 126);
  const pr = drawProp(id, prop);
  defs += scr.defs + hw.defs + pr.defs;

  const dorsal = hat
    ? ''
    : `<rect x="200" y="96" width="32" height="58" rx="16" transform="rotate(-14 216 125)" fill="url(#${id}-db1)"/>` +
      `<rect x="242" y="88" width="34" height="62" rx="17" fill="url(#${id}-db1)"/>` +
      `<rect x="284" y="100" width="32" height="54" rx="16" transform="rotate(14 300 127)" fill="url(#${id}-db1)"/>`;

  const body = `
    ${hw.back}
    ${dorsal}
    <!-- Metallic Tail Spike -->
    <path d="M168 398 C108 398 92 362 120 338 L136 364 Z" fill="${ridge[1]}"/>
    <!-- Side Bolt Hinges -->
    <circle cx="96" cy="276" r="24" fill="${ridge[0]}"/>
    <circle cx="416" cy="276" r="24" fill="${ridge[0]}"/>
    <!-- Base -->
    <rect x="210" y="384" width="92" height="34" rx="14" fill="#475569"/>
    <rect x="170" y="408" width="172" height="30" rx="15" fill="#334155"/>
    <!-- Rounded Robo-Dino Head -->
    <rect x="104" y="148" width="304" height="244" rx="82" fill="url(#${id}-db0)"/>
    ${scr.svg}
    ${hw.front}
    ${pr.svg}
    ${spec.zzz ? drawZzz(348, 134) : ''}
  `;
  return wrapSvg(defs, body);
}

function buildPixelBotModel(spec) {
  const { id, expr, shell = ['#E0F2FE', '#64748B'], btn = '#F43F5E', led, hat, prop } = spec;
  let defs = lin(`${id}-pb0`, 130, 96, 380, 440, [[0, shell[0]], [1, shell[1]]]);
  const scr = drawBotScreenFace(id, expr, 256, 224, 212, 146, 32, led);
  const hw = drawHeadWear(id, hat, 108, 118);
  const pr = drawProp(id, prop);
  defs += scr.defs + hw.defs + pr.defs;

  const controls = prop
    ? ''
    : `<rect x="156" y="346" width="44" height="14" rx="7" fill="#334155"/>` +
      `<rect x="171" y="331" width="14" height="44" rx="7" fill="#334155"/>` +
      `<circle cx="332" cy="340" r="14" fill="${btn}"/>` +
      `<circle cx="302" cy="364" r="14" fill="#38BDF8"/>`;

  const body = `
    ${hw.back}
    <!-- Pocket Handheld Vertical Pill Bot -->
    <rect x="116" y="110" width="280" height="316" rx="64" fill="url(#${id}-pb0)"/>
    <rect x="124" y="118" width="264" height="300" rx="56" fill="none" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="4"/>
    ${scr.svg}
    ${controls}
    <rect x="228" y="394" width="56" height="10" rx="5" fill="#475569" opacity="0.6"/>
    ${hw.front}
    ${pr.svg}
  `;
  return wrapSvg(defs, body);
}

/* ============================================================================
 * 9 Monster Species Builders (circle-safe friendly studio monsters, 36 total)
 * ============================================================================ */

function buildCyclops(spec) {
  const { id, eyeStyle, hat, prop, bodyStops = ['#6EE7B7', '#059669'], irisColor = '#38BDF8' } = spec;
  let defs = lin(`${id}-mc0`, 140, 110, 370, 430, [[0, bodyStops[0]], [1, bodyStops[1]]]);
  const hw = drawHeadWear(id, hat, 118, 108);
  const pr = drawProp(id, prop);
  defs += hw.defs + pr.defs;

  const giantEye =
    eyeStyle === 'sleepy'
      ? `<circle cx="256" cy="214" r="56" fill="#FFFFFF"/><path d="M222 214 Q256 244 290 214" fill="none" stroke="#0F172A" stroke-width="10" stroke-linecap="round"/>`
      : `<circle cx="256" cy="214" r="56" fill="#FFFFFF"/>` +
        `<circle cx="256" cy="214" r="34" fill="${irisColor}"/>` +
        `<circle cx="256" cy="214" r="19" fill="#0F172A"/>` +
        `<circle cx="242" cy="198" r="9" fill="#FFFFFF"/>` +
        `<circle cx="268" cy="226" r="4" fill="#FFFFFF" opacity="0.75"/>`;

  const body = `
    ${hw.back}
    <!-- Ear antenna knobs (monster-1 tribute) -->
    <path d="M138 228 L94 218 L94 250 L138 248 Z" fill="${bodyStops[1]}"/>
    <ellipse cx="88" cy="234" rx="22" ry="34" fill="${bodyStops[0]}"/>
    <path d="M374 228 L418 218 L418 250 L374 248 Z" fill="${bodyStops[1]}"/>
    <ellipse cx="424" cy="234" rx="22" ry="34" fill="${bodyStops[0]}"/>
    <!-- Rounded Cyclops Silhouette & Stubby Feet -->
    <ellipse cx="192" cy="414" rx="40" ry="24" fill="${bodyStops[1]}"/>
    <ellipse cx="320" cy="414" rx="40" ry="24" fill="${bodyStops[1]}"/>
    <path d="M132 246 C132 140 190 112 256 112 C322 112 380 140 380 246 C380 340 400 398 358 410 C320 420 302 396 256 396 C210 396 192 420 154 410 C112 398 132 340 132 246 Z" fill="url(#${id}-mc0)"/>
    ${giantEye}
    ${drawCheeks(168, 344, 272, '#FB7185', 0.4)}
    <!-- Friendly Tooth Grin -->
    <path d="M198 294 Q256 334 314 294" fill="none" stroke="#0F172A" stroke-width="9" stroke-linecap="round"/>
    <path d="M214 302 L226 322 L238 308 Z" fill="#FFFFFF"/>
    <path d="M274 308 L286 322 L298 302 Z" fill="#FFFFFF"/>
    ${hw.front}
    ${pr.svg}
    ${spec.zzz ? drawZzz(hat === 'nightcap' ? 116 : 340, hat === 'nightcap' ? 152 : 146) : ''}
  `;
  return wrapSvg(defs, hat === 'wizard' || hat === 'nightcap' ? `<g transform="translate(0 10)">${body}</g>` : body);
}

function buildHornMonster(spec) {
  const { id, eyeStyle, hat, prop, furStops = ['#A78BFA', '#6D28D9'], belly = '#F3E8FF', scarf } = spec;
  let defs = lin(`${id}-mh0`, 130, 130, 380, 420, [[0, furStops[0]], [1, furStops[1]]]);
  const hw = drawHeadWear(id, hat, 134, 108);
  const pr = drawProp(id, prop);
  const sc = scarf ? drawScarf(id, 336, 196, scarf) : { defs: '', svg: '' };
  defs += hw.defs + pr.defs + sc.defs;

  const body = `
    ${hw.back}
    <!-- Curved Crescent Horns -->
    <path d="M172 178 C134 148 134 108 164 98 C166 124 180 144 202 158 Z" fill="#FEF3C7"/>
    <path d="M340 178 C378 148 378 108 348 98 C346 124 332 144 310 158 Z" fill="#FEF3C7"/>
    <!-- Plump Trapezoid Yeti Monster Body -->
    <path d="M126 246 C126 164 182 142 256 142 C330 142 386 164 386 246 L402 372 C406 410 368 424 328 420 L314 398 L198 398 L184 420 C144 424 106 410 110 372 Z" fill="url(#${id}-mh0)"/>
    <ellipse cx="256" cy="340" rx="92" ry="66" fill="${belly}"/>
    <ellipse cx="256" cy="236" rx="102" ry="68" fill="${belly}" opacity="0.28"/>
    ${drawCheeks(168, 344, 266, '#FB7185', 0.45)}
    ${drawEyes(id, eyeStyle, 204, 308, 224, 18)}
    <!-- Cute Underbite Fang Smile -->
    <path d="M208 266 Q256 296 304 266" fill="none" stroke="#0F172A" stroke-width="8.5" stroke-linecap="round"/>
    <path d="M218 272 L228 256 L238 278 Z" fill="#FFFFFF"/>
    <path d="M274 278 L284 256 L294 272 Z" fill="#FFFFFF"/>
    ${sc.svg}
    ${hw.front}
    ${pr.svg}
  `;
  return wrapSvg(defs, body);
}

function buildSlimeMonster(spec) {
  const { id, eyeStyle, hat, prop, jellyStops = ['#6BC4F6', '#2563EB'], prismCore } = spec;
  let defs = lin(`${id}-msl0`, 130, 120, 380, 410, [[0, jellyStops[0]], [1, jellyStops[1]]]);
  const hw = drawHeadWear(id, hat, 146, 120);
  const pr = drawProp(id, prop);
  defs += hw.defs + pr.defs;

  const coreSvg = prismCore
    ? `<circle cx="256" cy="346" r="28" fill="#0F172A" opacity="0.28"/>` +
      `<path d="M256 326 L274 358 L238 358 Z" fill="#7BE3C4"/>` +
      `<path d="M256 326 L274 358 L256 358 Z" fill="#FDE047"/>`
    : '';

  const body = `
    ${hw.back}
    <!-- Little Puddle Splashes -->
    <circle cx="96" cy="378" r="14" fill="${jellyStops[0]}" opacity="0.85"/>
    <circle cx="414" cy="364" r="12" fill="${jellyStops[0]}" opacity="0.85"/>
    <!-- Translucent Jelly Dome Body -->
    <path d="M108 338 C108 214 176 146 256 146 C336 146 404 214 404 338 C404 398 346 410 256 410 C166 410 108 398 108 338 Z" fill="url(#${id}-msl0)"/>
    <!-- Glossy Top Highlight Band -->
    <path d="M148 232 C164 176 218 160 278 166 C234 178 188 210 168 258 C154 254 144 244 148 232 Z" fill="#FFFFFF" opacity="0.34"/>
    <circle cx="298" cy="186" r="10" fill="#FFFFFF" opacity="0.36"/>
    ${coreSvg}
    ${drawCheeks(162, 350, 294, '#FB7185', 0.45)}
    ${drawEyes(id, eyeStyle, 200, 312, 268, 19)}
    <path d="M238 296 Q247 306 256 294 Q265 306 274 296" fill="none" stroke="#0F172A" stroke-width="7" stroke-linecap="round"/>
    ${hw.front}
    ${pr.svg}
  `;
  return wrapSvg(defs, body);
}

function buildGhostMonster(spec) {
  const { id, eyeStyle, hat, prop, sheetStops = ['#E0E7FF', '#A5B4FC'] } = spec;
  let defs = lin(`${id}-mg0`, 140, 110, 370, 420, [[0, sheetStops[0]], [1, sheetStops[1]]]);
  const hw = drawHeadWear(id, hat, 118, 108);
  const pr = drawProp(id, prop);
  defs += hw.defs + pr.defs;

  const body = `
    ${hw.back}
    <!-- Floating Pastel Ghost Arms -->
    <ellipse cx="116" cy="276" rx="28" ry="18" transform="rotate(-24 116 276)" fill="${sheetStops[1]}"/>
    <ellipse cx="396" cy="276" rx="28" ry="18" transform="rotate(24 396 276)" fill="${sheetStops[1]}"/>
    <!-- Scalloped Wisp Dome Body (rich pastel tint + rim stroke so sharp on Light Discord too) -->
    <path d="M126 266 C126 154 182 114 256 114 C330 114 386 154 386 266 V388 Q364 414 342 388 Q314 360 286 388 Q256 416 226 388 Q198 360 170 388 Q148 414 126 388 Z" fill="url(#${id}-mg0)" stroke="#6366F1" stroke-opacity="0.32" stroke-width="6"/>
    <ellipse cx="220" cy="176" rx="56" ry="24" transform="rotate(-18 220 176)" fill="#FFFFFF" opacity="0.48"/>
    ${drawCheeks(168, 344, 268, '#FB7185', 0.45)}
    ${drawEyes(id, eyeStyle, 204, 308, 232, 19)}
    <ellipse cx="256" cy="264" rx="14" ry="16" fill="#0F172A"/>
    <ellipse cx="256" cy="270" rx="8" ry="6" fill="#FB7185"/>
    ${hw.front}
    ${pr.svg}
  `;
  return wrapSvg(defs, hat === 'wizard' ? `<g transform="translate(0 12)">${body}</g>` : body);
}

function buildTentacleMonster(spec) {
  const { id, eyeStyle, hat, prop, octoStops = ['#FB7185', '#E11D48'] } = spec;
  let defs = lin(`${id}-mt0`, 140, 120, 360, 410, [[0, octoStops[0]], [1, octoStops[1]]]);
  const hw = drawHeadWear(id, hat, 128, 122);
  const pr = drawProp(id, prop);
  defs += hw.defs + pr.defs;

  const body = `
    ${hw.back}
    <!-- Side Octo Fins -->
    <ellipse cx="122" cy="240" rx="30" ry="20" transform="rotate(-24 122 240)" fill="${octoStops[0]}"/>
    <ellipse cx="390" cy="240" rx="30" ry="20" transform="rotate(24 390 240)" fill="${octoStops[0]}"/>
    <!-- 4 Curled Bottom Tentacles -->
    <path d="M168 332 C126 376 112 406 140 416 C162 424 180 392 198 354" fill="${octoStops[1]}"/>
    <path d="M220 342 C204 390 202 424 226 424 C244 424 246 390 250 350" fill="${octoStops[1]}"/>
    <path d="M292 342 C308 390 310 424 286 424 C268 424 266 390 262 350" fill="${octoStops[1]}"/>
    <path d="M344 332 C386 376 400 406 372 416 C350 424 332 392 314 354" fill="${octoStops[1]}"/>
    <!-- Bubbly Kraken Head -->
    <circle cx="256" cy="242" r="126" fill="url(#${id}-mt0)"/>
    <ellipse cx="216" cy="176" rx="52" ry="26" transform="rotate(-20 216 176)" fill="#FFFFFF" opacity="0.24"/>
    ${drawCheeks(166, 346, 266, '#FFE4E6', 0.55)}
    ${drawEyes(id, eyeStyle, 200, 312, 232, 19)}
    <path d="M236 270 Q256 286 276 270" fill="none" stroke="#0F172A" stroke-width="7.5" stroke-linecap="round"/>
    ${hw.front}
    ${pr.svg}
  `;
  return wrapSvg(defs, body);
}

function buildTriclopsMonster(spec) {
  const { id, eyeStyle, hat, bodyStops = ['#A3E635', '#16A34A'], helmet } = spec;
  let defs = lin(`${id}-mtr0`, 150, 140, 360, 400, [[0, bodyStops[0]], [1, bodyStops[1]]]);
  const hw = drawHeadWear(id, hat, 152, 120);
  defs += hw.defs;

  let helmetBack = '';
  let helmetFront = '';
  if (helmet) {
    defs +=
      lin(`${id}-hd`, 110, 90, 400, 420, [[0, '#38BDF8', 0.28], [0.6, '#1E3A5F', 0.72], [1, '#0F172A', 0.88]]) +
      lin(`${id}-hr`, 100, 90, 412, 420, [[0, '#7DD3FC'], [0.5, '#7BE3C4'], [1, '#A78BFA']]);
    helmetBack = `<circle cx="256" cy="256" r="168" fill="url(#${id}-hd)"/>`;
    helmetFront =
      `<circle cx="256" cy="256" r="168" fill="none" stroke="url(#${id}-hr)" stroke-width="14"/>` +
      `<rect x="148" y="390" width="216" height="44" rx="22" fill="url(#${id}-hr)"/>`;
  }

  const midEye =
    eyeStyle === 'sleepy'
      ? `<path d="M242 198 Q256 212 270 198" fill="none" stroke="#0F172A" stroke-width="7" stroke-linecap="round"/>`
      : eyeStyle === 'happy'
        ? `<path d="M242 204 Q256 186 270 204" fill="none" stroke="#0F172A" stroke-width="7" stroke-linecap="round"/>`
        : `<circle cx="256" cy="198" r="16" fill="#0F172A"/><circle cx="251" cy="192" r="5" fill="#FFFFFF"/>`;

  const ants = helmet || hat
    ? ''
    : `<path d="M214 176 L190 120 M298 176 L322 120" stroke="${bodyStops[1]}" stroke-width="12" stroke-linecap="round"/>` +
      `<circle cx="188" cy="116" r="18" fill="#FDE047"/><circle cx="324" cy="116" r="18" fill="#7BE3C4"/>`;

  const body = `
    ${helmetBack}
    ${hw.back}
    ${ants}
    <ellipse cx="256" cy="378" rx="92" ry="56" fill="${bodyStops[1]}"/>
    <ellipse cx="256" cy="268" rx="134" ry="104" fill="url(#${id}-mtr0)"/>
    ${drawCheeks(166, 346, 286, '#FB7185', 0.42)}
    ${drawEyes(id, eyeStyle, 194, 318, 250, 17)}
    ${midEye}
    <path d="M228 292 Q256 314 284 292" fill="none" stroke="#0F172A" stroke-width="8" stroke-linecap="round"/>
    ${hw.front}
    ${helmetFront}
    ${spec.zzz ? drawZzz(348, 134) : ''}
  `;
  return wrapSvg(defs, body);
}

function buildGolemMonster(spec) {
  const { id, expr, stone = ['#94A3B8', '#475569'], crystal = ['#6BC4F6', '#7BE3C4'], hat, prop } = spec;
  let defs =
    lin(`${id}-mgl0`, 120, 130, 390, 410, [[0, stone[0]], [1, stone[1]]]) +
    lin(`${id}-mgl1`, 180, 90, 330, 190, [[0, crystal[0]], [1, crystal[1]]]);
  const scr = drawBotScreenFace(id, expr, 256, 266, 224, 132, 34, crystal);
  const pr = drawProp(id, prop);
  defs += scr.defs + pr.defs;

  const sproutTop = hat === 'sprout'
    ? `<path d="M256 154 V108" stroke="#16A34A" stroke-width="12" stroke-linecap="round"/><ellipse cx="222" cy="100" rx="34" ry="18" transform="rotate(-24 222 100)" fill="#4ADE80"/><ellipse cx="290" cy="100" rx="34" ry="18" transform="rotate(24 290 100)" fill="#22C55E"/>`
    : `<polygon points="256,82 288,154 224,154" fill="url(#${id}-mgl1)"/>` +
      `<polygon points="184,114 218,162 164,174" fill="${crystal[0]}"/>` +
      `<polygon points="328,114 348,174 294,162" fill="${crystal[1]}"/>`;

  const body = `
    ${sproutTop}
    <!-- Boulder Shoulder Fists -->
    <rect x="64" y="242" width="52" height="96" rx="22" fill="${stone[1]}"/>
    <rect x="396" y="242" width="52" height="96" rx="22" fill="${stone[1]}"/>
    <!-- Chamfered Hex Boulder Torso -->
    <path d="M164 146 L348 146 L402 214 L388 386 L326 420 L186 420 L124 386 L110 214 Z" fill="url(#${id}-mgl0)"/>
    <!-- Subtle Crystal Crack Sheen -->
    <path d="M148 180 L212 162 L152 212 Z" fill="#FFFFFF" opacity="0.16"/>
    ${scr.svg}
    ${pr.svg}
  `;
  return wrapSvg(defs, body);
}

function buildImpMonster(spec) {
  const { id, eyeStyle, hat, prop, bodyStops = ['#FB7185', '#E11D48'], wing = '#F43F5E', belly = '#FFE4E6' } = spec;
  let defs = lin(`${id}-mi0`, 140, 120, 370, 410, [[0, bodyStops[0]], [1, bodyStops[1]]]);
  const hw = drawHeadWear(id, hat, 152, 114);
  const pr = drawProp(id, prop);
  defs += hw.defs + pr.defs;

  const body = `
    ${hw.back}
    <!-- Bat / Dragon Wings -->
    <path d="M148 264 C88 214 66 236 74 284 Q96 276 108 302 Q128 292 146 318 Z" fill="${wing}"/>
    <path d="M364 264 C424 214 446 236 438 284 Q416 276 404 302 Q384 292 366 318 Z" fill="${wing}"/>
    <!-- Small Dragon Horns -->
    <path d="M188 182 L158 118 Q186 124 212 164 Z" fill="#FDE047"/>
    <path d="M324 182 L354 118 Q326 124 300 164 Z" fill="#FDE047"/>
    <!-- Tail -->
    <path d="M314 405 C372 418 410 390 417 345 L408 343 C396 380 364 398 314 387 Z" fill="${bodyStops[1]}"/>
    <g transform="translate(411.5 348) rotate(14.7)">
      <path d="M0 -27 C5 -14 14 -6 15 3 C15 8 8 5 0 1 C-8 5 -15 8 -15 3 C-14 -6 -5 -14 0 -27 Z" fill="#FDE047"/>
    </g>
    <!-- Body & Head -->
    <ellipse cx="256" cy="376" rx="92" ry="58" fill="${bodyStops[1]}"/>
    <ellipse cx="256" cy="384" rx="58" ry="44" fill="${belly}"/>
    <ellipse cx="256" cy="264" rx="122" ry="96" fill="url(#${id}-mi0)"/>
    ${drawCheeks(174, 338, 286, '#FFF1F2', 0.55)}
    ${drawEyes(id, eyeStyle, 204, 308, 250, 17)}
    <path d="M234 286 Q256 306 278 286" fill="none" stroke="#0F172A" stroke-width="7.5" stroke-linecap="round"/>
    ${hw.front}
    ${pr.svg}
  `;
  return wrapSvg(defs, body);
}

function buildPuffMonster(spec) {
  const { id, eyeStyle, prop, puffStops = ['#FDE047', '#F97316'], horns, scarf } = spec;
  let defs = lin(`${id}-mpf0`, 130, 130, 380, 400, [[0, puffStops[0]], [1, puffStops[1]]]);
  const sc = scarf ? drawScarf(id, 356, 174, scarf) : { defs: '', svg: '' };
  const pr = drawProp(id, prop);
  defs += sc.defs + pr.defs;

  // Scalloped 10-lobe fluffy cloud puff outline staying inside r <= 198!
  const puffs = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI * 2) / 10;
    puffs.push(`<circle cx="${f(256 + Math.cos(a) * 94)}" cy="${f(262 + Math.sin(a) * 86)}" r="66" fill="url(#${id}-mpf0)"/>`);
  }

  const sparks = horns
    ? `<polygon points="184,166 154,104 202,138" fill="#FDE047"/><polygon points="328,166 358,104 310,138" fill="#FDE047"/>`
    : '';

  const body = `
    ${sparks}
    <!-- Little Stubby Feet -->
    <ellipse cx="204" cy="408" rx="32" ry="18" fill="${puffStops[1]}"/>
    <ellipse cx="308" cy="408" rx="32" ry="18" fill="${puffStops[1]}"/>
    <!-- Scalloped Cloud Fur -->
    ${puffs.join('')}
    <ellipse cx="256" cy="262" rx="120" ry="110" fill="url(#${id}-mpf0)"/>
    ${drawCheeks(174, 338, 286, '#FB7185', 0.45)}
    ${drawEyes(id, eyeStyle, 206, 306, 252, 18)}
    <path d="M236 286 Q256 306 276 286" fill="none" stroke="#0F172A" stroke-width="7.5" stroke-linecap="round"/>
    ${sc.svg}
    ${pr.svg}
    ${spec.zzz ? drawZzz(348, 134) : ''}
  `;
  return wrapSvg(defs, body);
}

const SPECIES_BUILDERS = {
  cat: buildCat,
  axolotl: buildAxolotl,
  fox: buildFox,
  frog: buildFrog,
  panda: buildPanda,
  penguin: buildPenguin,
  bunny: buildBunny,
  shiba: buildShiba,
  owl: buildOwl,
  'cyber-bot': buildCyberBotModel,
  'neko-bot': buildNekoBotModel,
  'crt-bot': buildCrtBotModel,
  'astro-bot': buildAstroBotModel,
  'sprout-bot': buildSproutBotModel,
  'music-bot': buildMusicBotModel,
  'mech-bot': buildMechBotModel,
  'dino-bot': buildDinoBotModel,
  'pixel-bot': buildPixelBotModel,
  cyclops: buildCyclops,
  horn: buildHornMonster,
  slime: buildSlimeMonster,
  ghost: buildGhostMonster,
  tentacle: buildTentacleMonster,
  triclops: buildTriclopsMonster,
  golem: buildGolemMonster,
  imp: buildImpMonster,
  puff: buildPuffMonster,
};

/** Canonical catalog of 36 animal critters across 9 species. */
export const DISCORD_CRITTER_SPECS = [
  // Cat
  { id: 'cat-1', species: 'cat', label: 'Astro Cat', eyeStyle: 'normal', helmet: true },
  { id: 'cat-2', species: 'cat', label: 'DJ Cat', eyeStyle: 'wink', hat: 'headphones', note: true, furStops: ['#FFFBEB', '#CBD5E1'], earDark: '#475569', tux: true },
  { id: 'cat-3', species: 'cat', label: 'Sleepy Cat', eyeStyle: 'sleepy', hat: 'nightcap', zzz: true, furStops: ['#E2E8F0', '#94A3B8'], earDark: '#64748B' },
  { id: 'cat-4', species: 'cat', label: 'Dev Laptop Cat', eyeStyle: 'glasses', prop: 'laptop', furStops: ['#FDE68A', '#FB923C'], earDark: '#EA580C' },
  // Axolotl
  { id: 'axolotl-1', species: 'axolotl', label: 'Sakura Axolotl', eyeStyle: 'normal', headStops: ['#FFE4E6', '#FDA4AF'], gillStops: ['#FB7185', '#A855F7'], bodyFill: '#FB7185' },
  { id: 'axolotl-2', species: 'axolotl', label: 'Boba Axolotl', eyeStyle: 'happy', prop: 'boba', headStops: ['#F3E8FF', '#D8B4FE'], gillStops: ['#C084FC', '#6366F1'], bodyFill: '#A855F7' },
  { id: 'axolotl-3', species: 'axolotl', label: 'Royal Axolotl', eyeStyle: 'normal', hat: 'crown', headStops: ['#FFEDD5', '#FDBA74'], gillStops: ['#FB7185', '#F59E0B'], bodyFill: '#FB923C' },
  { id: 'axolotl-4', species: 'axolotl', label: 'Star Axolotl', eyeStyle: 'wink', prop: 'star', headStops: ['#CCFBF1', '#5EEAD4'], gillStops: ['#38BDF8', '#0D9488'], bodyFill: '#14B8A6' },
  // Fox
  { id: 'fox-1', species: 'fox', label: 'Cozy Fox', eyeStyle: 'normal', scarf: ['#38BDF8', '#0D9488'], furStops: ['#FDBA74', '#EA580C'], earOuter: '#9A3412' },
  { id: 'fox-2', species: 'fox', label: 'Arctic Beanie Fox', eyeStyle: 'happy', hat: 'beanie', furStops: ['#F8FAFC', '#CBD5E1'], earOuter: '#94A3B8', cheekColor: '#FFFFFF' },
  { id: 'fox-3', species: 'fox', label: 'Neon Shade Fox', eyeStyle: 'shades', furStops: ['#FDE047', '#F97316'], earOuter: '#C2410C' },
  { id: 'fox-4', species: 'fox', label: 'Cafe Fox', eyeStyle: 'normal', prop: 'coffee', furStops: ['#FDBA74', '#DC2626'], earOuter: '#991B1B' },
  // Frog
  { id: 'frog-1', species: 'frog', label: 'Mushroom Frog', eyeStyle: 'normal', hat: 'mushroom', bodyStops: ['#6EE7B7', '#10B981'] },
  { id: 'frog-2', species: 'frog', label: 'King Frog', eyeStyle: 'happy', hat: 'crown', bodyStops: ['#4ADE80', '#16A34A'] },
  { id: 'frog-3', species: 'frog', label: 'Wizard Frog', eyeStyle: 'normal', hat: 'wizard', prop: 'wand', bodyStops: ['#5EEAD4', '#0F766E'] },
  { id: 'frog-4', species: 'frog', label: 'Chill Frog', eyeStyle: 'shades', prop: 'coffee', bodyStops: ['#86EFAC', '#22C55E'] },
  // Panda
  { id: 'panda-1', species: 'panda', label: 'Bamboo Panda', eyeStyle: 'happy', prop: 'bamboo' },
  { id: 'panda-2', species: 'panda', label: 'Artist Panda', eyeStyle: 'wink', hat: 'beret' },
  { id: 'panda-3', species: 'panda', label: 'Cyber Red Panda', eyeStyle: 'vr', redPanda: true },
  { id: 'panda-4', species: 'panda', label: 'Sleepy Panda', eyeStyle: 'sleepy', scarf: ['#A78BFA', '#6366F1'], zzz: true },
  // Penguin
  { id: 'penguin-1', species: 'penguin', label: 'Cozy Penguin', eyeStyle: 'normal', scarf: ['#FB7185', '#E11D48'] },
  { id: 'penguin-2', species: 'penguin', label: 'Music Penguin', eyeStyle: 'happy', hat: 'headphones', note: true },
  { id: 'penguin-3', species: 'penguin', label: 'Winter Penguin', eyeStyle: 'wink', hat: 'beanie', prop: 'fish' },
  { id: 'penguin-4', species: 'penguin', label: 'Cool King Penguin', eyeStyle: 'shades', hat: 'crown' },
  // Bunny
  { id: 'bunny-1', species: 'bunny', label: 'Carrot Bunny', eyeStyle: 'normal', prop: 'carrot', furStops: ['#FFFFFF', '#E2E8F0'] },
  { id: 'bunny-2', species: 'bunny', label: 'Sakura Bunny', eyeStyle: 'happy', hat: 'flowers', furStops: ['#FFF1F2', '#FBCFE8'] },
  { id: 'bunny-3', species: 'bunny', label: 'Lunar Bunny', eyeStyle: 'normal', helmet: true, furStops: ['#E0E7FF', '#A5B4FC'] },
  { id: 'bunny-4', species: 'bunny', label: 'Gamer Lop Bunny', eyeStyle: 'wink', earLop: true, prop: 'gamepad', furStops: ['#FFEDD5', '#FDBA74'] },
  // Shiba
  { id: 'shiba-1', species: 'shiba', label: 'Heart Shiba', eyeStyle: 'happy', prop: 'heart' },
  { id: 'shiba-2', species: 'shiba', label: 'Detective Shiba', eyeStyle: 'glasses', hat: 'detective' },
  { id: 'shiba-3', species: 'shiba', label: 'Gamer Shiba', eyeStyle: 'wink', hat: 'headphones', prop: 'gamepad' },
  { id: 'shiba-4', species: 'shiba', label: 'Winter Shiba', eyeStyle: 'normal', scarf: ['#6BC4F6', '#4472DF'], hat: 'beanie' },
  // Owl
  { id: 'owl-1', species: 'owl', label: 'Scholar Owl', eyeStyle: 'glasses', prop: 'book', bodyStops: ['#6366F1', '#312E81'], bellyColor: '#E0E7FF' },
  { id: 'owl-2', species: 'owl', label: 'Wizard Owl', eyeStyle: 'normal', hat: 'wizard', prop: 'wand', bodyStops: ['#A855F7', '#581C87'], bellyColor: '#F3E8FF' },
  { id: 'owl-3', species: 'owl', label: 'Midnight Coffee Owl', eyeStyle: 'wink', prop: 'coffee', bodyStops: ['#B45309', '#78350F'], bellyColor: '#FEF3C7' },
  { id: 'owl-4', species: 'owl', label: 'Sleepy Owlet', eyeStyle: 'sleepy', zzz: true, bodyStops: ['#38BDF8', '#1D4ED8'], bellyColor: '#E0F2FE' },
];

/** Canonical catalog of 24 cyber-bot family mascots across 6 robot chassis lines. */
export const DISCORD_ROBOT_SPECS = [
  // Cyber Bot (flagship prototype line)
  { id: 'cyber-bot-1', species: 'cyber-bot', label: 'Classic Cyber Bot', expr: 'pill', orb: '#3ABA98' },
  { id: 'cyber-bot-2', species: 'cyber-bot', label: 'Love Heart Bot', expr: 'love', heart: true, chassis: ['#FFF1F2', '#FDA4AF'], ear: ['#FB7185', '#DB2777'], orb: '#F43F5E' },
  { id: 'cyber-bot-3', species: 'cyber-bot', label: 'DJ Glitch Bot', expr: 'eq', chassis: ['#CBD5E1', '#475569'], ear: ['#38BDF8', '#A855F7'], orb: '#6BC4F6', led: ['#38BDF8', '#A855F7'] },
  { id: 'cyber-bot-4', species: 'cyber-bot', label: 'Standby Bot', expr: 'sleepy', zzz: true, chassis: ['#E0E7FF', '#94A3B8'], ear: ['#818CF8', '#4F46E5'], orb: '#F5C466' },
  // Neko Bot
  { id: 'neko-bot-1', species: 'neko-bot', label: 'Mint Neko Bot', expr: 'pill', earGlow: ['#7BE3C4', '#38BDF8'], led: ['#7BE3C4', '#6BC4F6'] },
  { id: 'neko-bot-2', species: 'neko-bot', label: 'Sakura Neko Bot', expr: 'wink', chassis: ['#FFF1F2', '#FBCFE8'], earGlow: ['#FB7185', '#A855F7'], led: ['#FDA4AF', '#F472B6'] },
  { id: 'neko-bot-3', species: 'neko-bot', label: 'Gamer Neko Bot', expr: 'happy', prop: 'gamepad', chassis: ['#E2E8F0', '#64748B'], earGlow: ['#38BDF8', '#6366F1'] },
  { id: 'neko-bot-4', species: 'neko-bot', label: 'Laptop Neko Bot', expr: 'pill', prop: 'laptop', earGlow: ['#FDE047', '#F59E0B'] },
  // CRT Bot
  { id: 'crt-bot-1', species: 'crt-bot', label: 'Retro Pixel CRT', expr: 'happy', accent: '#38BDF8' },
  { id: 'crt-bot-2', species: 'crt-bot', label: 'Sunset Synth CRT', expr: 'shades', chassis: ['#FEF3C7', '#FDBA74'], accent: '#F43F5E', led: ['#FB7185', '#FDE047'] },
  { id: 'crt-bot-3', species: 'crt-bot', label: 'Cafe Coder CRT', expr: 'wink', prop: 'coffee', chassis: ['#E0E7FF', '#94A3B8'], accent: '#7BE3C4' },
  { id: 'crt-bot-4', species: 'crt-bot', label: 'Wizard Holo CRT', expr: 'pill', hat: 'wizard', prop: 'wand', chassis: ['#F3E8FF', '#A78BFA'], accent: '#A855F7' },
  // Astro Bot
  { id: 'astro-bot-1', species: 'astro-bot', label: 'Bubble EVA Bot', expr: 'pill' },
  { id: 'astro-bot-2', species: 'astro-bot', label: 'Jetpack Bot', expr: 'happy', jet: true, shell: ['#FFEDD5', '#94A3B8'], ring: ['#F59E0B', '#FB7185'] },
  { id: 'astro-bot-3', species: 'astro-bot', label: 'Cyclops Radar Bot', expr: 'cyclops', radar: true, shell: ['#E0F2FE', '#475569'] },
  { id: 'astro-bot-4', species: 'astro-bot', label: 'Halo King Bot', expr: 'wink', halo: true, hat: 'crown', shell: ['#F1F5F9', '#6366F1'] },
  // Sprout Bot
  { id: 'sprout-bot-1', species: 'sprout-bot', label: 'Leaf Sprout Bot', expr: 'happy', chassis: ['#ECFDF5', '#86EFAC'], led: ['#4ADE80', '#2DD4BF'] },
  { id: 'sprout-bot-2', species: 'sprout-bot', label: 'Toadstool Bot', expr: 'pill', hat: 'mushroom', chassis: ['#FFF1F2', '#CBD5E1'] },
  { id: 'sprout-bot-3', species: 'sprout-bot', label: 'Sakura Bloom Bot', expr: 'love', hat: 'flowers', chassis: ['#FDF2F8', '#CBD5E1'] },
  { id: 'sprout-bot-4', species: 'sprout-bot', label: 'Tea Time Bot', expr: 'wink', prop: 'coffee', chassis: ['#CCFBF1', '#64748B'], led: ['#5EEAD4', '#38BDF8'] },
  // Music Bot
  { id: 'music-bot-1', species: 'music-bot', label: 'Boombox EQ Bot', expr: 'eq', note: true },
  { id: 'music-bot-2', species: 'music-bot', label: 'Propeller Chibi Bot', expr: 'happy', propeller: true, chassis: ['#FEF9C3', '#94A3B8'], spk: ['#38BDF8', '#FB7185'] },
  { id: 'music-bot-3', species: 'music-bot', label: 'Prism Core Bot', expr: 'pill', prism: true, chassis: ['#CBD5E1', '#334155'], spk: ['#6BC4F6', '#7BE3C4'] },
  { id: 'music-bot-4', species: 'music-bot', label: 'Winter Beanie Bot', expr: 'wink', hat: 'beanie', scarf: ['#FB7185', '#E11D48'] },
  // Mech Bot
  { id: 'mech-bot-1', species: 'mech-bot', label: 'Cobalt Mecha Bot', expr: 'pill' },
  { id: 'mech-bot-2', species: 'mech-bot', label: 'Crimson Striker Bot', expr: 'shades', armor: ['#FCA5A5', '#991B1B'], fin: ['#FDE047', '#F59E0B'], led: ['#FB7185', '#FDE047'] },
  { id: 'mech-bot-3', species: 'mech-bot', label: 'Gamer Mecha Bot', expr: 'happy', prop: 'gamepad', armor: ['#E2E8F0', '#334155'], fin: ['#7BE3C4', '#0D9488'], led: ['#4ADE80', '#38BDF8'] },
  { id: 'mech-bot-4', species: 'mech-bot', label: 'Standby Mecha Bot', expr: 'sleepy', zzz: true, armor: ['#E0E7FF', '#475569'], fin: ['#A78BFA', '#6366F1'] },
  // Dino Bot
  { id: 'dino-bot-1', species: 'dino-bot', label: 'Mint Dino Bot', expr: 'happy' },
  { id: 'dino-bot-2', species: 'dino-bot', label: 'Lava Mech Dino', expr: 'wink', prop: 'star', chassis: ['#FDBA74', '#C2410C'], ridge: ['#FDE047', '#E11D48'], led: ['#FDE047', '#FB7185'] },
  { id: 'dino-bot-3', species: 'dino-bot', label: 'Arcade EQ Dino', expr: 'eq', hat: 'headphones', chassis: ['#E0E7FF', '#4F46E5'], ridge: ['#6BC4F6', '#7BE3C4'] },
  { id: 'dino-bot-4', species: 'dino-bot', label: 'Sleepy Dino Bot', expr: 'sleepy', hat: 'nightcap', zzz: true, chassis: ['#F3E8FF', '#7E22CE'] },
  // Pixel Handheld Bot
  { id: 'pixel-bot-1', species: 'pixel-bot', label: 'Pocket Arcade Bot', expr: 'pill' },
  { id: 'pixel-bot-2', species: 'pixel-bot', label: 'Crown Arcade Bot', expr: 'happy', hat: 'crown', shell: ['#FEF3C7', '#D97706'], btn: '#FB7185' },
  { id: 'pixel-bot-3', species: 'pixel-bot', label: 'Boba Pocket Bot', expr: 'love', prop: 'boba', shell: ['#F3E8FF', '#7C3AED'] },
  { id: 'pixel-bot-4', species: 'pixel-bot', label: 'Dev Pocket Bot', expr: 'wink', prop: 'coffee', shell: ['#E2E8F0', '#334155'] },
];

/** Canonical catalog of 36 friendly soft-glass monsters across 9 species. */
export const DISCORD_MONSTER_SPECS = [
  // Cyclops
  { id: 'cyclops-1', species: 'cyclops', label: 'Happy Cyclops', eyeStyle: 'normal' },
  { id: 'cyclops-2', species: 'cyclops', label: 'Wizard Cyclops', eyeStyle: 'normal', hat: 'wizard', prop: 'wand', bodyStops: ['#5EEAD4', '#0F766E'], irisColor: '#A855F7' },
  { id: 'cyclops-3', species: 'cyclops', label: 'Gamer Cyclops', eyeStyle: 'normal', hat: 'headphones', prop: 'gamepad', bodyStops: ['#86EFAC', '#15803D'], irisColor: '#F59E0B' },
  { id: 'cyclops-4', species: 'cyclops', label: 'Sleepy Cyclops', eyeStyle: 'sleepy', hat: 'nightcap', zzz: true, bodyStops: ['#A7F3D0', '#0D9488'] },
  // Horn Monster
  { id: 'horn-1', species: 'horn', label: 'Cozy Plum Yeti', eyeStyle: 'normal', scarf: ['#38BDF8', '#0D9488'] },
  { id: 'horn-2', species: 'horn', label: 'Snow Beanie Yeti', eyeStyle: 'happy', hat: 'beanie', furStops: ['#BAE6FD', '#0284C7'], belly: '#F8FAFC' },
  { id: 'horn-3', species: 'horn', label: 'Cafe Horn Monster', eyeStyle: 'wink', prop: 'coffee', furStops: ['#FDA4AF', '#BE123C'], belly: '#FFF1F2' },
  { id: 'horn-4', species: 'horn', label: 'King Yeti Monster', eyeStyle: 'normal', hat: 'crown', furStops: ['#FDBA74', '#B45309'], belly: '#FFFBEB' },
  // Slime
  { id: 'slime-1', species: 'slime', label: 'Satin Prism Slime', eyeStyle: 'normal', prismCore: true },
  { id: 'slime-2', species: 'slime', label: 'Sakura Boba Slime', eyeStyle: 'happy', prop: 'boba', jellyStops: ['#FDA4AF', '#E11D48'] },
  { id: 'slime-3', species: 'slime', label: 'Mushroom Slime', eyeStyle: 'wink', hat: 'mushroom', jellyStops: ['#5EEAD4', '#0D9488'] },
  { id: 'slime-4', species: 'slime', label: 'Starlight Slime', eyeStyle: 'normal', prop: 'star', jellyStops: ['#C4B5FD', '#6D28D9'] },
  // Ghost
  { id: 'ghost-1', species: 'ghost', label: 'Cozy Boo Ghost', eyeStyle: 'normal', prop: 'heart' },
  { id: 'ghost-2', species: 'ghost', label: 'Gamer Ghost', eyeStyle: 'shades', prop: 'gamepad', sheetStops: ['#CCFBF1', '#5EEAD4'] },
  { id: 'ghost-3', species: 'ghost', label: 'Wizard Ghost', eyeStyle: 'happy', hat: 'wizard', prop: 'wand', sheetStops: ['#F3E8FF', '#C4B5FD'] },
  { id: 'ghost-4', species: 'ghost', label: 'Dev Laptop Ghost', eyeStyle: 'wink', prop: 'laptop', sheetStops: ['#E0F2FE', '#93C5FD'] },
  // Tentacle
  { id: 'tentacle-1', species: 'tentacle', label: 'Coral Kraken', eyeStyle: 'happy' },
  { id: 'tentacle-2', species: 'tentacle', label: 'DJ Octo Monster', eyeStyle: 'wink', hat: 'headphones', octoStops: ['#A78BFA', '#6D28D9'] },
  { id: 'tentacle-3', species: 'tentacle', label: 'Royal Kraken', eyeStyle: 'normal', hat: 'crown', octoStops: ['#5EEAD4', '#0F766E'] },
  { id: 'tentacle-4', species: 'tentacle', label: 'Cafe Kraken', eyeStyle: 'normal', prop: 'coffee', octoStops: ['#FDBA74', '#EA580C'] },
  // Triclops
  { id: 'triclops-1', species: 'triclops', label: 'Cosmic Triclops', eyeStyle: 'normal' },
  { id: 'triclops-2', species: 'triclops', label: 'Astro Triclops', eyeStyle: 'normal', helmet: true, bodyStops: ['#5EEAD4', '#0D9488'] },
  { id: 'triclops-3', species: 'triclops', label: 'Sakura Triclops', eyeStyle: 'happy', hat: 'flowers', bodyStops: ['#FDA4AF', '#DB2777'] },
  { id: 'triclops-4', species: 'triclops', label: 'Sleepy Triclops', eyeStyle: 'sleepy', zzz: true, bodyStops: ['#A5B4FC', '#4338CA'] },
  // Crystal Golem
  { id: 'golem-1', species: 'golem', label: 'Prism Golem', expr: 'pill' },
  { id: 'golem-2', species: 'golem', label: 'Amethyst Golem', expr: 'happy', stone: ['#DDD6FE', '#5B21B6'], crystal: ['#F472B6', '#A855F7'] },
  { id: 'golem-3', species: 'golem', label: 'Moss Sprout Golem', expr: 'wink', hat: 'sprout', stone: ['#D6D3D1', '#57534E'], crystal: ['#4ADE80', '#22C55E'] },
  { id: 'golem-4', species: 'golem', label: 'Magma Cafe Golem', expr: 'pill', prop: 'coffee', stone: ['#64748B', '#1E293B'], crystal: ['#F59E0B', '#EF4444'] },
  // Winged Imp / Chibi Dragon
  { id: 'imp-1', species: 'imp', label: 'Ruby Baby Dragon', eyeStyle: 'happy' },
  { id: 'imp-2', species: 'imp', label: 'Sky Dragon Imp', eyeStyle: 'normal', prop: 'star', bodyStops: ['#6BC4F6', '#2563EB'], wing: '#38BDF8', belly: '#E0F2FE' },
  { id: 'imp-3', species: 'imp', label: 'Artist Imp', eyeStyle: 'wink', hat: 'beret', bodyStops: ['#F472B6', '#9D174D'], wing: '#C084FC', belly: '#FCE7F3' },
  { id: 'imp-4', species: 'imp', label: 'Gamer Imp', eyeStyle: 'shades', prop: 'gamepad', bodyStops: ['#818CF8', '#4338CA'], wing: '#6366F1', belly: '#E0E7FF' },
  // Fluffy Puff Monster
  { id: 'puff-1', species: 'puff', label: 'Sunny Cloud Puff', eyeStyle: 'happy' },
  { id: 'puff-2', species: 'puff', label: 'Spark Nimbus Puff', eyeStyle: 'shades', horns: true, puffStops: ['#A78BFA', '#4F46E5'] },
  { id: 'puff-3', species: 'puff', label: 'Cotton Candy Puff', eyeStyle: 'normal', scarf: ['#38BDF8', '#0D9488'], puffStops: ['#FBCFE8', '#EC4899'] },
  { id: 'puff-4', species: 'puff', label: 'Sleepy Cloud Puff', eyeStyle: 'sleepy', zzz: true, puffStops: ['#BAE6FD', '#3B82F6'] },
];

/** Builds a single 512x512 SVG vector critter or robot from its catalog spec. */
export function buildDiscordCritterSvg(spec) {
  const fn = SPECIES_BUILDERS[spec.species];
  if (!fn) throw new Error(`Unknown Discord icon species: "${spec.species}"`);
  return fn(spec);
}

/** Builds a clean gallery contact sheet (SVG) previewing all items in a Discord category. */
export function buildDiscordContactSheetSvg(items, { title, subtitle } = {}) {
  const cols = 6;
  const rows = Math.ceil(items.length / cols);
  const cellW = 224;
  const cellH = 220;
  const padX = 40;
  const topY = 104;
  const W = padX * 2 + cols * cellW;
  const H = topY + rows * cellH + 36;
  const headTitle = title || `SUCROSE WALLPAPER ENGINE — DISCORD RICH PRESENCE (${items.length})`;
  const headSub = subtitle || 'Theme-independent 512x512 transparent vectors · Circle-safe for Discord Rich Presence badges';

  const parts = [
    `<rect width="${W}" height="${H}" fill="#090C14"/>`,
    `<rect width="${W}" height="88" fill="#0D111C"/>`,
    `<rect y="87" width="${W}" height="1" fill="#1E293B"/>`,
    `<text x="${padX}" y="44" font-family="'Inter', 'Segoe UI', system-ui, sans-serif" font-size="24" font-weight="700" fill="#F8FAFC">${headTitle}</text>`,
    `<text x="${padX}" y="68" font-family="'Inter', 'Segoe UI', system-ui, sans-serif" font-size="13" font-weight="500" fill="#94A3B8">${headSub}</text>`,
  ];

  items.forEach((item, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = padX + col * cellW + 8;
    const y = topY + row * cellH + 8;
    const w = cellW - 16;
    const h = cellH - 16;
    parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#151A28" stroke="#222B42"/>`);
    parts.push(`<rect x="${x + 18}" y="${y + 14}" width="${w - 36}" height="132" rx="14" fill="#2B2D31"/>`);
    parts.push(`<image x="${x + (w - 116) * 0.5}" y="${y + 22}" width="116" height="116" href="${item.dataUri}"/>`);
    parts.push(`<text x="${x + w * 0.5}" y="${y + 170}" text-anchor="middle" font-family="'Inter', 'Segoe UI', system-ui, sans-serif" font-size="13" font-weight="700" fill="#F8FAFC">${item.label}</text>`);
    parts.push(`<text x="${x + w * 0.5}" y="${y + 189}" text-anchor="middle" font-family="'Cascadia Mono', ui-monospace, Consolas, monospace" font-size="11" fill="#7DD3FC">${item.id}.png</text>`);
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">\n${parts.join('\n')}\n</svg>\n`;
}
