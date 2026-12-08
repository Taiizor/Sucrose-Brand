/**
 * Architectural Kinetic Split-Plane social platform icon factory for Sucrose Portal (`OtherAbout.xaml`).
 * Uses crisp 60-degree stepped duotone surface planes (derived from Sucrose's Kinetic Notch geometry),
 * disciplined Swiss negative-space symbol cuts, zero generic gloss bubbles, and zero sparkle clichés.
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

/**
 * Renders a razor-clean two-plane circular medallion split along Sucrose's 60-degree Kinetic diagonal:
 * light matte satin upper-left facet + crisp deeper tonal lower-right anchor + subtle 6px edge chamfer.
 */
function wrapKineticDisc(uid, { lightPlane, darkPlane, splitAccent = '#090D1A', innerSvg, splitAngle = [60, 420] }) {
  const defs =
    lin(`${uid}-lp`, 40, 40, 380, 380, lightPlane) +
    lin(`${uid}-dp`, 140, 140, 460, 460, darkPlane) +
    `<clipPath id="${uid}-clip"><circle cx="256" cy="256" r="244"/></clipPath>`;

  const [yLeft, yRight] = splitAngle;
  const body = `
    <g clip-path="url(#${uid}-clip)">
      <!-- Upper-Left Illuminated Kinetic Plane -->
      <circle cx="256" cy="256" r="244" fill="url(#${uid}-lp)"/>
      <!-- Lower-Right Stepped Tonal Plane (60-deg architectural fold, zero blur) -->
      <path d="M-20 ${yRight} L532 ${yLeft} V532 H-20 Z" fill="url(#${uid}-dp)"/>
      <!-- Crisp Architectural Plane Edge Subtle Catch -->
      <line x1="-20" y1="${yRight}" x2="532" y2="${yLeft}" stroke="${splitAccent}" stroke-opacity="0.14" stroke-width="4"/>
      <!-- Precision Foreground Mark -->
      ${innerSvg}
      <!-- Subtle Architectural Chamfer Ring (zero fake blur/glow) -->
      <circle cx="256" cy="256" r="241" fill="none" stroke="#FFFFFF" stroke-opacity="0.18" stroke-width="6"/>
    </g>
  `;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">\n` +
    `<defs>\n${defs}\n</defs>\n` +
    `${body}\n</svg>\n`
  );
}

/**
 * Canonical catalog of the 7 social platform badges used in `Sucrose.Portal/Views/Controls/OtherAbout.xaml`.
 */
export const SOCIAL_ICON_SPECS = [
  { id: 'Email', label: 'Email', target: 'mailto:taiizor@vegalya.com' },
  { id: 'YouTube', label: 'YouTube', target: 'youtube.com/@iTaiizor' },
  { id: 'Facebook', label: 'Facebook', target: 'facebook.com/iTaiizor' },
  { id: 'Instagram', label: 'Instagram', target: 'instagram.com/Taiizor' },
  { id: 'Twitter', label: 'Twitter', target: 'twitter.com/iTaiizor' },
  { id: 'Reddit', label: 'Reddit', target: 'reddit.com/user/iTaiizor' },
  { id: 'LinkedIn', label: 'LinkedIn', target: 'linkedin.com/in/Taiizor' },
];

function buildEmail() {
  // Architectural Nordic Emerald-Mint split with negative-space gapped folded envelope (no messy lines)
  const innerSvg = `
    <!-- Top Folded Envelope Flap -->
    <path d="M132 162 H380 C392 162 400 174 390 184 L268 272 C261 277 251 277 244 272 L122 184 C112 174 120 162 132 162 Z" fill="#FFFFFF"/>
    <!-- Clean Negative-Space Pocket Fold Separated by Gap Cut -->
    <path d="M114 214 L236 302 C248 310 264 310 276 302 L398 214 V318 C398 338 382 354 362 354 H150 C130 354 114 338 114 318 Z" fill="#FFFFFF" fill-opacity="0.92"/>
  `;
  return wrapKineticDisc('sc-em', {
    lightPlane: [[0, '#34D399'], [1, '#10B981']],
    darkPlane: [[0, '#0D9488'], [1, '#0F766E']],
    innerSvg,
  });
}

function buildYouTube() {
  // Architectural Crimson-Ruby split with geometric notched screen + negative play triangle
  const innerSvg = `
    <path d="M168 154 H344 C378 154 404 180 404 214 V298 C404 332 378 358 344 358 H168 C134 358 108 332 108 298 V214 C108 180 134 154 168 154 Z M226 206 V306 L314 256 Z" fill="#FFFFFF" fill-rule="evenodd"/>
  `;
  return wrapKineticDisc('sc-yt', {
    lightPlane: [[0, '#FB7185'], [1, '#F43F5E']],
    darkPlane: [[0, '#E11D48'], [1, '#9F1239']],
    innerSvg,
  });
}

function buildFacebook() {
  // Editorial Ultramarine split with clean cropped lowercase f anchored into bottom disc rim
  const innerSvg = `
    <path d="M294 504 V318 H348 L358 250 H294 V208 C294 182 308 168 338 168 H364 V110 C352 108 324 106 300 106 C236 106 204 144 204 204 V250 H154 V318 H204 V504 Z" fill="#FFFFFF"/>
  `;
  return wrapKineticDisc('sc-fb', {
    lightPlane: [[0, '#60A5FA'], [1, '#3B82F6']],
    darkPlane: [[0, '#2563EB'], [1, '#1E3A8A']],
    innerSvg,
  });
}

function buildInstagram() {
  // Disciplined sunset plane step without muddy rainbow muddle
  const innerSvg = `
    <rect x="132" y="132" width="248" height="248" rx="68" fill="none" stroke="#FFFFFF" stroke-width="34"/>
    <circle cx="256" cy="256" r="54" fill="none" stroke="#FFFFFF" stroke-width="32"/>
    <circle cx="330" cy="182" r="19" fill="#FFFFFF"/>
  `;
  return wrapKineticDisc('sc-ig', {
    lightPlane: [[0, '#F59E0B'], [0.48, '#EC4899'], [1, '#8B5CF6']],
    darkPlane: [[0, '#DB2777'], [0.55, '#9333EA'], [1, '#4F46E5']],
    innerSvg,
  });
}

function buildTwitter() {
  // Crisp Glacial Sky architectural split with clean geometric bird profile
  const innerSvg = `
    <path d="M392 174 C382 178 372 181 362 182 C373 175 381 165 385 152 C375 158 364 162 352 164 C342 154 328 148 313 148 C283 148 259 172 259 202 C259 206 259 210 260 214 C215 212 175 190 148 157 C143 165 141 174 141 184 C141 203 151 220 166 229 C157 229 149 226 142 222 V223 C142 249 160 271 185 276 C180 277 175 278 170 278 C166 278 163 278 160 277 C167 299 187 314 211 315 C193 329 170 338 145 338 C141 338 136 338 132 337 C156 353 185 362 216 362 C316 362 371 279 371 207 V200 C381 193 388 184 392 174 Z" fill="#FFFFFF"/>
  `;
  return wrapKineticDisc('sc-tw', {
    lightPlane: [[0, '#38BDF8'], [1, '#0EA5E9']],
    darkPlane: [[0, '#0284C7'], [1, '#0369A1']],
    innerSvg,
  });
}

function buildReddit() {
  // Crisp Swiss negative-space Snoo silhouette (even-odd cutouts, zero blurry toy blush)
  const innerSvg = `
    <path d="M256 196 L278 130 L328 142" fill="none" stroke="#FFFFFF" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="342" cy="146" r="25" fill="#FFFFFF"/>
    <circle cx="152" cy="248" r="28" fill="#FFFFFF"/>
    <circle cx="360" cy="248" r="28" fill="#FFFFFF"/>
    <ellipse cx="256" cy="274" rx="114" ry="84" fill="#FFFFFF"/>
    <circle cx="212" cy="264" r="21" fill="#C2410C"/>
    <circle cx="300" cy="264" r="21" fill="#C2410C"/>
    <path d="M214 312 Q256 338 298 312" fill="none" stroke="#C2410C" stroke-width="19" stroke-linecap="round"/>
  `;
  return wrapKineticDisc('sc-rd', {
    lightPlane: [[0, '#FB923C'], [1, '#F97316']],
    darkPlane: [[0, '#EA580C'], [1, '#C2410C']],
    innerSvg,
  });
}

function buildLinkedIn() {
  // Deep Architectural Indigo-Sapphire split (contrasts cleanly beside Terracotta & Glacier Sky)
  const innerSvg = `
    <circle cx="170" cy="166" r="27" fill="#FFFFFF"/>
    <rect x="144" y="216" width="52" height="146" rx="14" fill="#FFFFFF"/>
    <path d="M224 228 Q224 216 236 216 H258 Q268 216 268 226 V236 C278 218 298 208 320 208 C358 208 378 234 378 278 V350 Q378 362 366 362 H338 Q326 362 326 350 V284 C326 264 314 252 296 252 C278 252 268 264 268 286 V350 Q268 362 256 362 H236 Q224 362 224 350 Z" fill="#FFFFFF"/>
  `;
  return wrapKineticDisc('sc-in', {
    lightPlane: [[0, '#6366F1'], [1, '#4F46E5']],
    darkPlane: [[0, '#3730A3'], [1, '#1E1B4B']],
    innerSvg,
  });
}

const BUILDERS = {
  Email: buildEmail,
  YouTube: buildYouTube,
  Facebook: buildFacebook,
  Instagram: buildInstagram,
  Twitter: buildTwitter,
  Reddit: buildReddit,
  LinkedIn: buildLinkedIn,
};

/** Builds a clean 512x512 SVG vector string for one social platform badge ID. */
export function buildSocialIconSvg(id) {
  const fn = BUILDERS[id];
  if (!fn) throw new Error(`Unknown social icon ID: "${id}"`);
  return fn();
}

/**
 * Generates an English contact sheet SVG showcasing all social platform coins across
 * Light (#F8F8F8) and Dark (#202020) Portal cards at 48px and exact 32px UI scale.
 */
export function buildSocialContactSheetSvg(items) {
  const W = 1440;
  const cols = 4;
  const padX = 36;
  const gap = 22;
  const cardW = Math.floor((W - padX * 2 - gap * (cols - 1)) / cols);
  const cardH = 220;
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
        <!-- Light Portal Surface (#F8F8F8) -->
        <rect x="16" y="16" width="${cardW * 0.5 - 22}" height="96" rx="12" fill="#F8F8F8" stroke="#E2E8F0"/>
        <image x="28" y="34" width="48" height="48" href="${it.pngUri}"/>
        <image x="90" y="42" width="32" height="32" href="${it.pngUri}"/>
        <text x="24" y="102" font-family="'Inter', 'Segoe UI', system-ui, sans-serif" font-size="10" font-weight="600" fill="#475569">LIGHT 48 · 32</text>
        <!-- Dark Portal Surface (#202020) -->
        <rect x="${cardW * 0.5 + 6}" y="16" width="${cardW * 0.5 - 22}" height="96" rx="12" fill="#202020" stroke="#3F3F46"/>
        <image x="${cardW * 0.5 + 18}" y="34" width="48" height="48" href="${it.pngUri}"/>
        <image x="${cardW * 0.5 + 80}" y="42" width="32" height="32" href="${it.pngUri}"/>
        <text x="${cardW * 0.5 + 14}" y="102" font-family="'Inter', 'Segoe UI', system-ui, sans-serif" font-size="10" font-weight="600" fill="#CBD5E1">DARK 48 · 32</text>
        <!-- Metadata -->
        <text x="18" y="144" font-family="'Inter', 'Segoe UI', system-ui, sans-serif" font-size="17" font-weight="700" fill="#F8FAFC">${it.label}</text>
        <text x="18" y="168" font-family="'Cascadia Mono', ui-monospace, Consolas, monospace" font-size="11.5" fill="#94A3B8">${it.target}</text>
        <text x="18" y="196" font-family="'Cascadia Mono', ui-monospace, Consolas, monospace" font-size="12" font-weight="600" fill="#7DD3FC">${it.id}.{svg,png}</text>
      </g>`;
  });

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">\n` +
    `<rect width="${W}" height="${H}" fill="#090C14"/>\n` +
    `<rect width="${W}" height="${headH - 16}" fill="#0D111C"/>\n` +
    `<text x="${padX}" y="44" font-family="'Inter', 'Segoe UI', system-ui, sans-serif" font-size="25" font-weight="800" fill="#F8FAFC">SUCROSE PORTAL — SOCIAL PLATFORM ICONS (${items.length})</text>\n` +
    `<text x="${padX}" y="72" font-family="'Inter', 'Segoe UI', system-ui, sans-serif" font-size="14" font-weight="500" fill="#94A3B8">Architectural Kinetic Split-Plane icons for Sucrose.Portal/Assets/Social · Light (#F8F8F8) &amp; Dark (#202020) @ 48px / 32px</text>\n` +
    `${cards}\n</svg>\n`
  );
}
