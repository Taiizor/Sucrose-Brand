/**
 * Unified Soft Glass Studio vector icon factory for Sucrose Launcher system tray context menu items.
 * All 13 icons share identical optical bounds (64..448 on a 512px grid), uniform chunky geometry weights
 * (44-64px primary strokes/masses for 16px/24px legibility), borderless satin two-stop gradients,
 * subtle top-left glass speculars, and dual contrast across Light (#F8F8F8) and Dark (#323232) menus.
 */

const f = (n) => {
  const v = Math.round(n * 100) / 100;
  return String(Object.is(v, -0) ? 0 : v);
};

function lin(id, x1, y1, x2, y2, stops) {
  const s = stops
    .map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`)
    .join('');
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}">${s}</linearGradient>`;
}

function wrapSvg(defs, body) {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">\n` +
    (defs ? `<defs>\n${defs}\n</defs>\n` : '') +
    `${body}\n</svg>\n`
  );
}

/**
 * Canonical catalog of the 13 Sucrose Launcher ContextMenuStrip icons
 * (11 direct drop-in replacements for Sucrose.Shared.Launcher/Assets + 2 dedicated icons).
 */
export const TRAY_MENU_ICON_SPECS = [
  {
    id: 'DashboardLayout',
    resourceKey: 'Launcher.OpenIcon',
    label: 'Open Sucrose',
    command: 'CommandInterface',
  },
  {
    id: 'LightOn',
    resourceKey: 'Launcher.WallOpenIcon',
    label: 'Open Wallpaper',
    command: 'CommandEngine (Start)',
  },
  {
    id: 'LightOff',
    resourceKey: 'Launcher.WallCloseIcon',
    label: 'Close Wallpaper',
    command: 'CommandEngine (Stop)',
  },
  {
    id: 'Fire',
    resourceKey: 'Launcher.WallReloadIcon',
    label: 'Reload Wallpaper',
    command: 'CommandReload',
  },
  {
    id: 'Change',
    resourceKey: 'Launcher.WallChangeIcon',
    label: 'Change Wallpaper',
    command: 'SSSHC.Change',
  },
  {
    id: 'ColorPalette',
    resourceKey: 'Launcher.WallCustomizeIcon',
    label: 'Customize Wallpaper',
    command: 'CommandProperty',
  },
  {
    id: 'Engineering',
    resourceKey: 'Launcher.SettingIcon',
    label: 'Settings',
    command: 'CommandSetting',
  },
  {
    id: 'TestTube',
    resourceKey: 'Launcher.ReportIcon',
    label: 'Report Issue',
    command: 'CommandReport',
  },
  {
    id: 'Sent',
    resourceKey: 'Launcher.FeedbackIcon',
    label: 'Send Feedback',
    command: 'CommandFeedback',
  },
  {
    id: 'Reload',
    resourceKey: 'Launcher.UpdateIcon',
    label: 'Check for Updates',
    command: 'CommandUpdate',
  },
  {
    id: 'Exit',
    resourceKey: 'Launcher.ExitIcon',
    label: 'Exit',
    command: 'CommandClose',
  },
  {
    id: 'UpdateCheck',
    resourceKey: 'Launcher.UpdateIcon (Dedicated)',
    label: 'App Update Check',
    command: 'CommandUpdate (Dedicated)',
  },
  {
    id: 'WallpaperChange',
    resourceKey: 'Launcher.WallChangeIcon (Dedicated)',
    label: 'Change Wallpaper',
    command: 'SSSHC.Change (Dedicated)',
  },
];

function buildDashboardLayout() {
  const defs =
    lin('tm-dl-a', 64, 64, 240, 286, [[0, '#6BC4F6'], [1, '#2563EB']]) +
    lin('tm-dl-b', 274, 64, 448, 198, [[0, '#7BE3C4'], [1, '#0D9488']]) +
    lin('tm-dl-c', 64, 314, 238, 448, [[0, '#5EEAD4'], [1, '#0284C7']]) +
    lin('tm-dl-d', 274, 226, 448, 448, [[0, '#60A5FA'], [1, '#4F46E5']]);

  const tileGloss = (x, y, w) =>
    `<rect x="${x + 18}" y="${y + 16}" width="${w - 36}" height="14" rx="7" fill="#FFFFFF" opacity="0.28"/>`;

  const body = `
    <rect x="64" y="64" width="174" height="222" rx="40" fill="url(#tm-dl-a)"/>
    <rect x="274" y="64" width="174" height="134" rx="38" fill="url(#tm-dl-b)"/>
    <rect x="64" y="314" width="174" height="134" rx="38" fill="url(#tm-dl-c)"/>
    <rect x="274" y="226" width="174" height="222" rx="40" fill="url(#tm-dl-d)"/>
    ${tileGloss(64, 64, 174)}
    ${tileGloss(274, 64, 174)}
    ${tileGloss(64, 314, 174)}
    ${tileGloss(274, 226, 174)}
  `;
  return wrapSvg(defs, body);
}

/** Shared Soft Glass light bulb geometry used identically by LightOn & LightOff. */
function buildBulb({ uid, lit }) {
  const defs = lit
    ? lin(`${uid}-g`, 156, 110, 356, 350, [[0, '#FDE047'], [0.5, '#F59E0B'], [1, '#EA580C']]) +
      lin(`${uid}-b`, 196, 360, 316, 448, [[0, '#818CF8'], [1, '#4338CA']])
    : lin(`${uid}-g`, 156, 110, 356, 350, [[0, '#CBD5E1'], [0.55, '#94A3B8'], [1, '#64748B']]) +
      lin(`${uid}-b`, 196, 360, 316, 448, [[0, '#818CF8'], [1, '#4338CA']]);

  const rays = lit
    ? [-142, -90, -38]
        .map((deg) => {
          const r = (deg * Math.PI) / 180;
          const x1 = 256 + Math.cos(r) * 158;
          const y1 = 224 + Math.sin(r) * 158;
          const x2 = 256 + Math.cos(r) * 190;
          const y2 = 224 + Math.sin(r) * 190;
          return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="#F59E0B" stroke-width="32" stroke-linecap="round"/>`;
        })
        .join('\n    ')
    : '';

  const filament = lit ? '#FFFBEB' : '#475569';
  const body = `
    ${rays}
    <!-- Sculpted Borderless Bulb Dome -->
    <path d="M198 350 C198 318 140 284 140 212 C140 146 192 98 256 98 C320 98 372 146 372 212 C372 284 314 318 314 350 Z" fill="url(#${uid}-g)"/>
    <!-- Identical Specular & Clean Y-Stem Inside -->
    <path d="M178 198 C182 154 210 128 248 124" fill="none" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round" opacity="${lit ? '0.45' : '0.52'}"/>
    <path d="M256 342 V252 M224 216 L256 252 L288 216" fill="none" stroke="${filament}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- Matching Socket Base -->
    <rect x="194" y="362" width="124" height="26" rx="13" fill="url(#${uid}-b)"/>
    <rect x="200" y="396" width="112" height="24" rx="12" fill="url(#${uid}-b)"/>
    <rect x="224" y="428" width="64" height="20" rx="10" fill="#312E81"/>
  `;
  return wrapSvg(defs, body);
}

function buildLightOn() {
  return buildBulb({ uid: 'tm-lo', lit: true });
}

function buildLightOff() {
  return buildBulb({ uid: 'tm-lf', lit: false });
}

function buildFire() {
  const defs =
    lin('tm-fr-o', 140, 70, 360, 450, [[0, '#FB7185'], [0.45, '#F97316'], [1, '#E11D48']]) +
    lin('tm-fr-i', 200, 210, 310, 446, [[0, '#FEF08A'], [1, '#F59E0B']]);

  const body = `
    <path d="M276 64 C294 128 242 158 248 210 C252 242 276 254 294 238 C306 218 308 188 304 166 C358 198 398 258 398 320 C398 398 336 450 256 450 C176 450 114 398 114 322 C114 268 142 214 176 174 C174 202 184 224 198 232 C194 164 224 102 276 64 Z" fill="url(#tm-fr-o)"/>
    <path d="M254 238 C278 278 318 306 318 356 C318 400 290 426 256 426 C222 426 194 400 194 356 C194 318 220 278 254 238 Z" fill="url(#tm-fr-i)"/>
    <ellipse cx="236" cy="364" rx="14" ry="28" fill="#FFFFFF" opacity="0.32"/>
  `;
  return wrapSvg(defs, body);
}

function buildChange() {
  const defs =
    lin('tm-ch-t', 84, 74, 444, 238, [[0, '#FB7185'], [1, '#E11D48']]) +
    lin('tm-ch-b', 68, 274, 428, 438, [[0, '#7BE3C4'], [1, '#0D9488']]);

  const body = `
    <path d="M98 128 H292 V92 C292 78 308 72 320 82 L434 148 C446 155 446 169 434 176 L320 242 C308 252 292 246 292 232 V196 H98 C78 196 68 182 68 162 C68 142 78 128 98 128 Z" fill="url(#tm-ch-t)"/>
    <rect x="92" y="142" width="194" height="14" rx="7" fill="#FFFFFF" opacity="0.28"/>
    <path d="M414 316 H220 V280 C220 266 204 260 192 270 L78 336 C66 343 66 357 78 364 L192 430 C204 440 220 434 220 420 V384 H414 C434 384 444 370 444 350 C444 330 434 316 414 316 Z" fill="url(#tm-ch-b)"/>
    <rect x="226" y="330" width="194" height="14" rx="7" fill="#FFFFFF" opacity="0.28"/>
  `;
  return wrapSvg(defs, body);
}

function buildColorPalette() {
  const defs =
    lin('tm-cp-1', 72, 72, 198, 436, [[0, '#FB7185'], [1, '#E11D48']]) +
    lin('tm-cp-2', 90, 90, 350, 420, [[0, '#FDE047'], [1, '#F59E0B']]) +
    lin('tm-cp-3', 100, 260, 444, 440, [[0, '#6BC4F6'], [1, '#2563EB']]) +
    lin('tm-cp-h', 72, 314, 196, 436, [[0, '#CBD5E1'], [1, '#64748B']]);

  // Three plump Soft-Glass swatch blades with concentric r=62 pivot arc so zero corner protrudes at 45 deg
  const blade = (deg, gradId) => `
    <g transform="rotate(${deg} 134 378)">
      <path d="M72 378 V108 A36 36 0 0 1 108 72 H160 A36 36 0 0 1 196 108 V378 A62 62 0 0 1 72 378 Z" fill="url(#${gradId})"/>
      <rect x="90" y="90" width="88" height="14" rx="7" fill="#FFFFFF" opacity="0.32"/>
    </g>`;

  const body = `
    ${blade(90, 'tm-cp-3')}
    ${blade(45, 'tm-cp-2')}
    ${blade(0, 'tm-cp-1')}
    <rect x="70" y="314" width="128" height="128" rx="38" fill="url(#tm-cp-h)"/>
    <circle cx="134" cy="378" r="24" fill="#FFFFFF" opacity="0.92"/>
  `;
  return wrapSvg(defs, body);
}

function buildEngineering() {
  const defs = lin('tm-en-g', 70, 70, 442, 442, [[0, '#FDE047'], [0.45, '#F59E0B'], [1, '#EA580C']]);

  const cx = 256;
  const cy = 256;
  const nTeeth = 6;
  const rOuter = 196;
  const rRoot = 144;
  const toothHalf = 0.21;
  const rootHalf = 0.29;
  const pts = [];

  for (let i = 0; i < nTeeth; i++) {
    const mid = (i * Math.PI * 2) / nTeeth - Math.PI / 2;
    const p1 = [cx + Math.cos(mid - rootHalf) * rRoot, cy + Math.sin(mid - rootHalf) * rRoot];
    const p2 = [cx + Math.cos(mid - toothHalf) * rOuter, cy + Math.sin(mid - toothHalf) * rOuter];
    const p3 = [cx + Math.cos(mid + toothHalf) * rOuter, cy + Math.sin(mid + toothHalf) * rOuter];
    const p4 = [cx + Math.cos(mid + rootHalf) * rRoot, cy + Math.sin(mid + rootHalf) * rRoot];
    if (i === 0) pts.push(`M${f(p1[0])} ${f(p1[1])}`);
    else pts.push(`A${rRoot} ${rRoot} 0 0 1 ${f(p1[0])} ${f(p1[1])}`);
    pts.push(`L${f(p2[0])} ${f(p2[1])}`);
    pts.push(`A${rOuter} ${rOuter} 0 0 1 ${f(p3[0])} ${f(p3[1])}`);
    pts.push(`L${f(p4[0])} ${f(p4[1])}`);
  }
  pts.push('Z');
  const rHole = 68;
  const hole = `M${cx + rHole} ${cy} A${rHole} ${rHole} 0 1 0 ${cx - rHole} ${cy} A${rHole} ${rHole} 0 1 0 ${cx + rHole} ${cy} Z`;

  const body = `
    <path d="${pts.join(' ')} ${hole}" fill="url(#tm-en-g)" fill-rule="evenodd"/>
    <circle cx="${cx}" cy="${cy}" r="106" fill="none" stroke="#FFFFFF" stroke-width="14" opacity="0.28"/>
  `;
  return wrapSvg(defs, body);
}

function buildTestTube() {
  const defs =
    lin('tm-tt-g', 110, 72, 402, 438, [[0, '#7DD3FC'], [1, '#2563EB']]) +
    lin('tm-tt-r', 172, 72, 340, 114, [[0, '#6BC4F6'], [1, '#0284C7']]) +
    lin('tm-tt-l', 110, 260, 402, 438, [[0, '#FB7185'], [1, '#E11D48']]) +
    `<clipPath id="tm-tt-clip"><path d="M196 106 H316 V188 L412 360 C432 396 406 438 364 438 H148 C106 438 80 396 100 360 L196 188 Z"/></clipPath>`;

  const body = `
    <!-- Solid Sculpted Sky-Glass Flask Body (borderless unified weight) -->
    <g clip-path="url(#tm-tt-clip)">
      <rect x="80" y="96" width="352" height="348" fill="url(#tm-tt-g)"/>
      <!-- Ruby-Coral Reactive Liquid Fill Bottom Half -->
      <rect x="80" y="276" width="352" height="170" fill="url(#tm-tt-l)"/>
      <rect x="80" y="268" width="352" height="18" fill="#FDA4AF" opacity="0.65"/>
      <!-- Soft Specular Highlight & Clean Bubbles -->
      <rect x="210" y="122" width="16" height="84" rx="8" fill="#FFFFFF" opacity="0.32"/>
      <circle cx="216" cy="364" r="24" fill="#FFF1F2" opacity="0.88"/>
      <circle cx="292" cy="340" r="16" fill="#FFF1F2" opacity="0.88"/>
      <circle cx="260" cy="222" r="15" fill="#E0F2FE" opacity="0.92"/>
    </g>
    <!-- Flask Rim Collar -->
    <rect x="170" y="72" width="172" height="44" rx="22" fill="url(#tm-tt-r)"/>
    <rect x="190" y="84" width="112" height="12" rx="6" fill="#FFFFFF" opacity="0.3"/>
  `;
  return wrapSvg(defs, body);
}

function buildSent() {
  const defs =
    lin('tm-sn-a', 68, 72, 440, 280, [[0, '#7DD3FC'], [1, '#38BDF8']]) +
    lin('tm-sn-b', 200, 120, 440, 438, [[0, '#60A5FA'], [1, '#2563EB']]) +
    lin('tm-sn-c', 200, 220, 390, 380, [[0, '#1D4ED8'], [1, '#1E3A8A']]);

  const body = `
    <path d="M72 224 L436 74 L208 296 Z" fill="url(#tm-sn-a)"/>
    <path d="M208 296 L436 74 L294 438 Z" fill="url(#tm-sn-b)"/>
    <path d="M208 296 L436 74 L242 368 L208 296 Z" fill="url(#tm-sn-c)"/>
    <line x1="112" y1="212" x2="376" y2="104" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round" opacity="0.35"/>
  `;
  return wrapSvg(defs, body);
}

function buildReload() {
  const defs =
    lin('tm-rl-a', 110, 100, 440, 290, [[0, '#FDE047'], [1, '#F59E0B']]) +
    lin('tm-rl-b', 110, 100, 440, 290, [[0, '#FBBF24'], [1, '#EA580C']]);

  const arrowD =
    'M154.9 192.2 A22 22 0 0 1 118.4 167.6 A166 166 0 0 1 417.1 215.9 ' +
    'L446.2 208.6 L397.8 281.0 L345.3 233.7 L374.4 226.5 A122 122 0 0 0 154.9 192.2 Z';

  const body = `
    <path d="${arrowD}" fill="url(#tm-rl-a)" stroke="url(#tm-rl-a)" stroke-width="10" stroke-linejoin="round"/>
    <g transform="rotate(180 256 256)">
      <path d="${arrowD}" fill="url(#tm-rl-b)" stroke="url(#tm-rl-b)" stroke-width="10" stroke-linejoin="round"/>
    </g>
  `;
  return wrapSvg(defs, body);
}

function buildExit() {
  const defs =
    lin('tm-ex-a', 100, 100, 412, 412, [[0, '#FB7185'], [1, '#E11D48']]) +
    lin('tm-ex-b', 412, 100, 100, 412, [[0, '#F43F5E'], [1, '#BE123C']]);

  const body = `
    <line x1="118" y1="118" x2="394" y2="394" stroke="url(#tm-ex-a)" stroke-width="82" stroke-linecap="round"/>
    <line x1="394" y1="118" x2="118" y2="394" stroke="url(#tm-ex-b)" stroke-width="82" stroke-linecap="round"/>
    <line x1="126" y1="126" x2="214" y2="214" stroke="#FFFFFF" stroke-width="16" stroke-linecap="round" opacity="0.28"/>
    <line x1="386" y1="126" x2="298" y2="214" stroke="#FFFFFF" stroke-width="16" stroke-linecap="round" opacity="0.24"/>
  `;
  return wrapSvg(defs, body);
}

function buildUpdateCheck() {
  const defs =
    lin('tm-uc-arc', 80, 76, 444, 436, [[0, '#6BC4F6'], [1, '#2563EB']]) +
    lin('tm-uc-up', 190, 146, 322, 366, [[0, '#7BE3C4'], [1, '#0D9488']]);

  // Open 270-deg clockwise Cobalt scan-cycle ring wrapping a bold Mint upgrade arrow (same 52px glyph gauge as Reload/Change)
  const orbitD =
    'M392.4 334.7 A24 24 0 0 1 434.0 358.7 A196 196 0 1 1 398.9 124.2 ' +
    'L418.2 100.4 L424.0 184.0 L341.0 176.0 L360.3 152.2 A148 148 0 1 0 392.4 334.7 Z';

  const body = `
    <!-- Orbiting Scan Arrow (pure floating Soft-Glass silhouette, no box/badge) -->
    <path d="${orbitD}" fill="url(#tm-uc-arc)" stroke="url(#tm-uc-arc)" stroke-width="8" stroke-linejoin="round"/>
    <!-- Centered Chunky Upward Upgrade Arrow -->
    <rect x="230" y="232" width="52" height="128" rx="26" fill="url(#tm-uc-up)"/>
    <path d="M256 150 L328 240 H184 Z" fill="url(#tm-uc-up)" stroke="url(#tm-uc-up)" stroke-width="20" stroke-linejoin="round"/>
    <rect x="240" y="256" width="12" height="72" rx="6" fill="#FFFFFF" opacity="0.28"/>
  `;
  return wrapSvg(defs, body);
}

function buildWallpaperChange() {
  const defs =
    lin('tm-wc-sky', 68, 76, 384, 344, [[0, '#6BC4F6'], [1, '#2563EB']]) +
    lin('tm-wc-hill', 80, 210, 380, 350, [[0, '#7BE3C4'], [1, '#0D9488']]) +
    lin('tm-wc-sun', 120, 128, 192, 200, [[0, '#FDE047'], [1, '#F59E0B']]) +
    lin('tm-wc-arw', 200, 290, 444, 440, [[0, '#FB7185'], [1, '#E11D48']]) +
    `<clipPath id="tm-wc-clip"><rect x="68" y="80" width="312" height="264" rx="52"/></clipPath>`;

  // Clean Soft-Glass rounded wallpaper canvas + overlapping full-scale Coral swap arrow (zero circular mini-stickers!)
  const body = `
    <!-- Primary Scenic Wallpaper Tile (same 52px corner language & borderless fills) -->
    <g clip-path="url(#tm-wc-clip)">
      <rect x="68" y="80" width="312" height="264" fill="url(#tm-wc-sky)"/>
      <circle cx="156" cy="166" r="34" fill="url(#tm-wc-sun)"/>
      <path d="M56 344 L190 218 Q224 186 258 218 L392 344 Z" fill="url(#tm-wc-hill)"/>
      <rect x="90" y="98" width="150" height="14" rx="7" fill="#FFFFFF" opacity="0.28"/>
    </g>
    <!-- Bold Next/Swap Arrow Overlapping Bottom-Right at Sibling Stroke Gauge -->
    <path d="M214 336 H344 V302 C344 288 360 282 372 292 L446 356 C458 365 458 379 446 388 L372 452 C360 462 344 456 344 442 V408 H214 C194 408 184 392 184 372 C184 352 194 336 214 336 Z" fill="url(#tm-wc-arw)"/>
    <rect x="208" y="352" width="130" height="14" rx="7" fill="#FFFFFF" opacity="0.28"/>
  `;
  return wrapSvg(defs, body);
}

const BUILDERS = {
  DashboardLayout: buildDashboardLayout,
  LightOn: buildLightOn,
  LightOff: buildLightOff,
  Fire: buildFire,
  Change: buildChange,
  ColorPalette: buildColorPalette,
  Engineering: buildEngineering,
  TestTube: buildTestTube,
  Sent: buildSent,
  Reload: buildReload,
  Exit: buildExit,
  UpdateCheck: buildUpdateCheck,
  WallpaperChange: buildWallpaperChange,
};

/** Builds a clean 512x512 SVG vector string for one tray menu icon ID. */
export function buildTrayMenuIconSvg(id) {
  const fn = BUILDERS[id];
  if (!fn) throw new Error(`Unknown tray menu icon ID: "${id}"`);
  return fn();
}

/**
 * Generates an inspection contact sheet SVG demonstrating every tray menu icon
 * across Light (#F8F8F8) and Dark (#323232) Launcher ContextMenuStrip surfaces at 48px and 24px.
 */
export function buildTrayMenuContactSheetSvg(items) {
  const W = 1440;
  const cols = 4;
  const padX = 36;
  const gap = 22;
  const cardW = Math.floor((W - padX * 2 - gap * (cols - 1)) / cols);
  const cardH = 228;
  const headH = 112;
  const rows = Math.ceil(items.length / cols);
  const H = headH + rows * cardH + (rows - 1) * gap + 40;

  let cards = '';
  items.forEach((it, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = padX + col * (cardW + gap);
    const y = headH + row * (cardH + gap);

    cards += `
      <g transform="translate(${x} ${y})">
        <rect width="${cardW}" height="${cardH}" rx="18" fill="#13192B" stroke="#263149" stroke-width="2"/>
        <!-- Light Tray Preview Strip (#F8F8F8) -->
        <rect x="16" y="16" width="${cardW * 0.5 - 22}" height="96" rx="12" fill="#F8F8F8" stroke="#E2E8F0"/>
        <image x="28" y="34" width="48" height="48" href="${it.png64Uri}"/>
        <image x="94" y="46" width="24" height="24" href="${it.png64Uri}"/>
        <text x="16" y="106" font-family="'Inter', 'Segoe UI', system-ui, sans-serif" font-size="10" font-weight="600" fill="#475569" dx="8" dy="-4">LIGHT 48 · 24</text>
        <!-- Dark Tray Preview Strip (#323232) -->
        <rect x="${cardW * 0.5 + 6}" y="16" width="${cardW * 0.5 - 22}" height="96" rx="12" fill="#323232" stroke="#4B5563"/>
        <image x="${cardW * 0.5 + 18}" y="34" width="48" height="48" href="${it.png64Uri}"/>
        <image x="${cardW * 0.5 + 84}" y="46" width="24" height="24" href="${it.png64Uri}"/>
        <text x="${cardW * 0.5 + 14}" y="102" font-family="'Inter', 'Segoe UI', system-ui, sans-serif" font-size="10" font-weight="600" fill="#CBD5E1">DARK 48 · 24</text>
        <!-- Label & Mapping -->
        <text x="18" y="142" font-family="'Inter', 'Segoe UI', system-ui, sans-serif" font-size="17" font-weight="700" fill="#F8FAFC">${it.label}</text>
        <text x="18" y="166" font-family="'Cascadia Mono', ui-monospace, Consolas, monospace" font-size="12" font-weight="600" fill="#94A3B8">${it.command}</text>
        <text x="18" y="192" font-family="'Cascadia Mono', ui-monospace, Consolas, monospace" font-size="12" font-weight="600" fill="#7DD3FC">${it.id}.{svg,png,ico}</text>
        <text x="18" y="210" font-family="'Cascadia Mono', ui-monospace, Consolas, monospace" font-size="11" fill="#64748B">${it.resourceKey}</text>
      </g>`;
  });

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">\n` +
    `<rect width="${W}" height="${H}" fill="#090C14"/>\n` +
    `<rect width="${W}" height="${headH - 16}" fill="#0D111C"/>\n` +
    `<text x="${padX}" y="44" font-family="'Inter', 'Segoe UI', system-ui, sans-serif" font-size="25" font-weight="800" fill="#F8FAFC">SUCROSE WALLPAPER ENGINE — TRAY CONTEXT MENU ICONS (${items.length})</text>\n` +
    `<text x="${padX}" y="72" font-family="'Inter', 'Segoe UI', system-ui, sans-serif" font-size="14" font-weight="500" fill="#94A3B8">Soft Glass Studio unified replacement icons for Sucrose.Shared.Launcher/Assets · Light (#F8F8F8) &amp; Dark (#323232) @ 48px / 24px</text>\n` +
    `${cards}\n</svg>\n`
  );
}
