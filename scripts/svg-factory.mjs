/**
 * SVG asset builder for the Sucrose Wallpaper Engine Kinetic Notch identity.
 * Every text label, font, color override, and geometry parameter is driven by `tokens.json` (`rendering`).
 */

import { measureTextPx } from './render-helper.mjs';

const CX = 512;
const CY = 548;

const f = (n) => {
  const v = Math.round(n * 100) / 100;
  return String(Object.is(v, -0) ? 0 : v);
};

const rad = (deg) => (deg * Math.PI) / 180;
const polar = (cx, cy, r, deg) => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))];

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stops(arr) {
  return arr
    .map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`)
    .join('');
}

function lin(id, x1, y1, x2, y2, st) {
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}">${stops(st)}</linearGradient>`;
}

function radial(id, cx, cy, r, st) {
  return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fx="${f(cx)}" fy="${f(cy)}">${stops(st)}</radialGradient>`;
}

function wrapSvg(width, height, viewBox, body, defs = '') {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${viewBox}">\n` +
    (defs ? `<defs>\n${defs}\n</defs>\n` : '') +
    `${body}\n</svg>\n`
  );
}

/** Exact handcrafted kinetic swallowtail notch arm path centered at local origin. */
export function buildKineticNotchArmPath(dOut = 198) {
  const kScale = dOut / 195;
  const S = (x, y) => `${f(x * kScale)} ${f(y * kScale)}`;
  return (
    `M${S(-166, 116)}` +
    `C${S(-224, 116)} ${S(-262, 68)} ${S(-232, 14)}` +
    `L${S(-64, -278)}` +
    `C${S(-26, -344)} ${S(62, -344)} ${S(100, -278)}` +
    `L${S(196, -112)}` +
    `C${S(162, -152)} ${S(112, -162)} ${S(62, -158)}` +
    `L${S(-96, 116)}Z`
  );
}

/**
 * Renders the 3-arm cyclically woven glass prism group with symmetric corner overlap shading
 * and continuous translucent white bevel highlights.
 */
export function buildMarkLayers(theme, uid, scale, markCfg) {
  const barLocal = buildKineticNotchArmPath(markCfg.dOut);
  const rotOff = markCfg.rotationDeg;
  const rots = [0, 120, 240];
  let defs = '';
  let inner = '';

  rots.forEach((r, i) => {
    const ang = r + rotOff;
    // Light source at the mark's centre: each arm is brightest along the inner triangle and deepens
    // toward its outer corners. The centre is the rotation origin, so all three arms match exactly.
    defs += radial(`${uid}-g${i}`, 0, 0, 470 * (markCfg.dOut / 195), [
      [0, theme.arms[i][0]],
      [1, theme.arms[i][1]],
    ]);
    defs += `<clipPath id="${uid}-c${i}"><path d="${barLocal}" transform="rotate(${ang})"/></clipPath>`;
  });

  // Base 3 arms
  rots.forEach((r, i) => {
    const ang = r + rotOff;
    inner += `<path d="${barLocal}" transform="rotate(${ang})" fill="url(#${uid}-g${i})"/>`;
  });

  // Cyclic weave BEFORE corner shadows so Arm 0 sits over Arm 2 and receives identical darkening
  const ang0 = rots[0] + rotOff;
  inner += `<g clip-path="url(#${uid}-c2)"><path d="${barLocal}" transform="rotate(${ang0})" fill="url(#${uid}-g0)"/></g>`;

  // Symmetric fold cast shadows & translucent overlap darkening across all 3 corners
  const shadowOff = markCfg.castShadowOffset;
  for (let i = 0; i < 3; i++) {
    const next = (i + 1) % 3;
    const angNext = rots[next] + rotOff;
    const dx = Math.cos(rad(angNext + 30)) * shadowOff;
    const dy = Math.sin(rad(angNext + 30)) * shadowOff;
    inner += `<g clip-path="url(#${uid}-c${i})"><g transform="translate(${f(dx)} ${f(dy)})"><path d="${barLocal}" transform="rotate(${angNext})" fill="${markCfg.overlapShadowColor}" fill-opacity="${f(markCfg.overlapShadowOpacity)}"/></g></g>`;
  }

  // Translucent glass bevel rim highlight across all 3 arms
  rots.forEach((r, i) => {
    const ang = r + rotOff;
    inner += `<g clip-path="url(#${uid}-c${i})"><path d="${barLocal}" transform="rotate(${ang})" fill="none" stroke="${markCfg.glassHighlightColor}" stroke-opacity="${f(markCfg.glassHighlightOpacity)}" stroke-width="${f(markCfg.glassHighlightWidth)}"/></g>`;
  });

  return {
    defs,
    group: `<g transform="translate(${CX} ${CY}) scale(${f(scale)})">${inner}</g>`,
  };
}

/**
 * Builds a monochrome stencil SVG with configurable separation gaps across the woven folds.
 * `small` applies `smallScaleMultiplier` (tray-size icons); otherwise it matches the colour mark's size.
 */
export function buildMonoSvg(uid, fill, opacity, markCfg, small = false) {
  const barLocal = buildKineticNotchArmPath(markCfg.dOut);
  const rotOff = markCfg.rotationDeg;
  const gap = f(markCfg.monoGapWidth);
  const armAt = (ang, attrs) => `<path d="${barLocal}" transform="rotate(${ang})" ${attrs}/>`;
  // An arm drawn "over" earlier ones: its gap-wide black outline cuts them, then its fill restores itself.
  const cutArm = (ang) => armAt(ang, `fill="#fff" stroke="#000" stroke-width="${gap}"`) + armAt(ang, 'fill="#fff"');
  const [a0, a1, a2] = [0, 120, 240].map((r) => r + rotOff);
  const defs =
    // Arm 2 grown slightly past half a gap: covers the strip that arm 2's own cut removed from arm 0.
    // The extra margin keeps this edge off the cut's anti-aliased edge, which would leave a hairline seam.
    `<mask id="${uid}-halo" maskUnits="userSpaceOnUse" x="-512" y="-512" width="1024" height="1024">` +
    armAt(a2, `fill="#fff" stroke="#fff" stroke-width="${f(markCfg.monoGapWidth + 6)}"`) +
    `</mask>` +
    `<mask id="${uid}-mo">` +
    `<rect x="-512" y="-512" width="1024" height="1024" fill="#000"/>` +
    cutArm(a0) +
    cutArm(a1) +
    cutArm(a2) +
    // Close the cyclic weave like the colour mark: arm 0 crosses over arm 2.
    `<g mask="url(#${uid}-halo)">${cutArm(a0)}</g>` +
    `</mask>`;
  const opAttr = opacity < 1 ? ` fill-opacity="${f(opacity)}"` : '';
  const monoScale = markCfg.scale * (small ? markCfg.smallScaleMultiplier : 1);
  const body =
    `<g transform="translate(${CX} ${CY}) scale(${f(monoScale)})">` +
    `<rect x="-512" y="-512" width="1024" height="1024" fill="${fill}"${opAttr} mask="url(#${uid}-mo)"/>` +
    `</g>`;
  return wrapSvg(1024, 1024, '0 0 1024 1024', body, defs);
}

/** Builds reusable vector layers (defs + group) for the squircle app icon container. */
export function buildAppIconLayers(theme, uid, markCfg) {
  const tileLayers = buildMarkLayers(theme, `${uid}-mark`, markCfg.scale, markCfg);
  const pad = markCfg.tilePadding;
  const boxSize = 1024 - pad * 2;
  const rx = markCfg.tileRadius;
  const trimRx = Math.max(0, rx - 3);
  const trimTop = markCfg.tileTrimOpacityTop;

  const defs =
    lin(`${uid}-tbg`, 512, pad, 512, 1024 - pad, [
      [0, theme.tileBg[0]],
      [1, theme.tileBg[1]],
    ]) +
    lin(`${uid}-trim`, 512, pad, 512, 1024 - pad, [
      [0, '#FFFFFF', trimTop],
      [0.35, '#FFFFFF', 0.05],
      [1, '#FFFFFF', 0.08],
    ]) +
    radial(`${uid}-tglow`, 512, 512, 460, [
      [0, theme.core, markCfg.tileGlowOpacity],
      [1, theme.core, 0],
    ]) +
    `<clipPath id="${uid}-tclip"><rect x="${f(pad)}" y="${f(pad)}" width="${f(boxSize)}" height="${f(boxSize)}" rx="${f(rx)}"/></clipPath>` +
    tileLayers.defs;

  const group =
    `<rect x="${f(pad)}" y="${f(pad)}" width="${f(boxSize)}" height="${f(boxSize)}" rx="${f(rx)}" fill="url(#${uid}-tbg)"/>` +
    `<rect x="${f(pad)}" y="${f(pad)}" width="${f(boxSize)}" height="${f(boxSize)}" rx="${f(rx)}" fill="url(#${uid}-tglow)"/>` +
    `<g clip-path="url(#${uid}-tclip)">` +
    `<g transform="translate(512 512) scale(${f(markCfg.tileMarkScale)}) translate(-512 -512)">${tileLayers.group}</g>` +
    `</g>` +
    `<rect x="${f(pad + 3)}" y="${f(pad + 3)}" width="${f(boxSize - 6)}" height="${f(boxSize - 6)}" rx="${f(trimRx)}" fill="none" stroke="url(#${uid}-trim)" stroke-width="6"/>`;

  return { defs, group };
}

/** Computes layout metrics for horizontal typographic lockup using typography tokens. */
export function getHorizontalWordmarkMetrics(typo) {
  const fullText = typo.horizontalSubtitle
    ? `${typo.wordmarkText} ${typo.horizontalSubtitle}`
    : typo.wordmarkText;
  const hasLongTitle = fullText.length > typo.wordmarkText.length;
  const markSize = 264;
  const markScale = markSize / 1024;
  const fs = 146;
  const ls = typo.wordmarkLetterSpacing;

  if (!hasLongTitle) {
    return {
      width: 1280,
      height: 360,
      hasLongTitle,
      fullText,
      markScale,
      markTx: 190 - CX * markScale,
      markTy: 172 - CY * markScale,
      textX: 368,
      textY: 232,
      fs,
      ls,
    };
  }

  const height = 280;
  const textX = 276;
  const textW = measureTextPx(fullText, fs, { weight: 700, letterSpacing: ls, family: typo.fontFamily });
  const width = Math.max(1280, Math.ceil((textX + textW + 70) / 10) * 10);
  return {
    width,
    height,
    hasLongTitle,
    fullText,
    markScale,
    markTx: 142 - CX * markScale,
    markTy: 140 - 494 * markScale,
    textX,
    textY: 192,
    fs,
    ls,
  };
}

/** Builds horizontal or stacked typographic lockup SVG using typography tokens. */
function buildWordmark(theme, uid, { layout, mode }, rendering) {
  const typo = rendering.typography;
  const markCfg = rendering.mark;
  const dark = mode === 'dark';
  const textColor = dark ? typo.wordmarkColorDark : typo.wordmarkColorLight;
  const subColor = dark ? typo.subtitleColorDark : typo.subtitleColorLight;
  const fontAttr = escapeXml(typo.fontFamily);
  const layers = buildMarkLayers(theme, `${uid}-m`, markCfg.scale, markCfg);

  if (layout === 'horizontal') {
    const m = getHorizontalWordmarkMetrics(typo);
    const body =
      `<g transform="translate(${f(m.markTx)} ${f(m.markTy)}) scale(${f(m.markScale)})">${layers.group}</g>` +
      `<text x="${m.textX}" y="${m.textY}" font-family="${fontAttr}" font-size="${m.fs}" font-weight="700" letter-spacing="${f(m.ls)}" fill="${textColor}">${escapeXml(m.fullText)}</text>`;
    return wrapSvg(m.width, m.height, `0 0 ${m.width} ${m.height}`, body, layers.defs);
  }

  const W = 800;
  const H = 800;
  const markScale = 440 / 1024;
  const markTx = 400 - CX * markScale;
  const markTy = 290 - CY * markScale;
  const subText = typo.stackedSubtitle
    ? `<text x="400" y="676" text-anchor="middle" font-family="${fontAttr}" font-size="22" font-weight="600" letter-spacing="6" fill="${subColor}">${escapeXml(typo.stackedSubtitle)}</text>`
    : '';
  const body =
    `<g transform="translate(${f(markTx)} ${f(markTy)}) scale(${f(markScale)})">${layers.group}</g>` +
    `<text x="400" y="618" text-anchor="middle" font-family="${fontAttr}" font-size="120" font-weight="700" letter-spacing="${f(typo.wordmarkLetterSpacing + 1)}" fill="${textColor}">${escapeXml(typo.wordmarkText)}</text>` +
    subText;
  return wrapSvg(W, H, `0 0 ${W} ${H}`, body, layers.defs);
}

/** Builds shared full-bleed theme gradient canvas, radial core glow, and optional orbital rings. */
function buildSceneCanvas(theme, uid, width, height, mx, my, markSize, bn) {
  const minD = Math.max(Math.min(width, height), 220);
  const barSpanStart = width * 0.36;
  const barSpanEnd = width * 0.64;
  const defs =
    lin(`${uid}-bg`, 0, 0, width, height, [
      [0, theme.tileBg[0]],
      [1, theme.tileBg[1]],
    ]) +
    radial(`${uid}-glow-a`, mx, my, minD * 0.74, [
      [0, theme.core, bn.glowPrimaryOpacity],
      [1, theme.core, 0],
    ]) +
    radial(`${uid}-glow-b`, width - minD * 0.26, height * 0.72, minD * 0.68, [
      [0, theme.arms[2][0], bn.glowSecondaryOpacity],
      [1, theme.arms[2][0], 0],
    ]) +
    lin(`${uid}-bar`, barSpanStart, 0, barSpanEnd, 0, [
      [0, theme.arms[0][0]],
      [0.5, theme.arms[1][0]],
      [1, theme.arms[2][0]],
    ]);

  const strokeW = Math.max(0.8, minD * 0.0022);
  const rings = bn.showRings
    ? `<g opacity="${f(bn.ringOpacity)}" fill="none" stroke="#FFFFFF">` +
      `<circle cx="${f(mx)}" cy="${f(my)}" r="${f(markSize * 0.66)}" stroke-width="${f(strokeW * 1.4)}"/>` +
      `<circle cx="${f(mx)}" cy="${f(my)}" r="${f(markSize * 0.96)}" stroke-width="${f(strokeW)}" stroke-dasharray="${f(strokeW * 7)} ${f(strokeW * 9)}"/>` +
      `</g>`
    : '';

  const backdrop =
    `<rect width="${width}" height="${height}" fill="url(#${uid}-bg)"/>` +
    `<rect width="${width}" height="${height}" fill="url(#${uid}-glow-a)"/>` +
    `<rect width="${width}" height="${height}" fill="url(#${uid}-glow-b)"/>` +
    rings;

  return { defs, backdrop };
}

/** Places a centered Kinetic Notch vector mark at (`mx`, `my`) with pixel size `markSize`. */
function placeCenteredMark(theme, uid, mx, my, markSize, markCfg) {
  const layers = buildMarkLayers(theme, `${uid}-m`, markCfg.scale, markCfg);
  const ms = markSize / 1024;
  const tx = mx - CX * ms;
  const ty = my - CY * ms;
  return {
    defs: layers.defs,
    group: `<g transform="translate(${f(tx)} ${f(ty)}) scale(${f(ms)})">${layers.group}</g>`,
  };
}

/**
 * Builds an installer window background: the Kinetic Notch mark at `scene.markCenter` (fractions of the
 * canvas) with the hero banner's glows and orbital rings, and no text, so the installer draws its own.
 * Glow and ring strengths follow `rendering.banner`, so the installer stays in step with the hero banner.
 */
export function buildInstallerBackgroundSvg(theme, scene, rendering) {
  const bn = rendering.banner;
  const [width, height] = scene.size;
  const uid = `ib-${scene.name}`;
  const mx = width * scene.markCenter[0];
  const my = height * scene.markCenter[1];
  const markSize = scene.markSize;
  const minD = Math.min(width, height);
  const sw = Math.max(1, minD * 0.0016);
  const mark = placeCenteredMark(theme, uid, mx, my, markSize, rendering.mark);

  const defs =
    lin(`${uid}-bg`, 0, 0, width, height, [
      [0, theme.tileBg[0]],
      [1, theme.tileBg[1]],
    ]) +
    radial(`${uid}-glow-a`, mx, my, markSize * 1.55, [
      [0, theme.core, f(bn.glowPrimaryOpacity * 1.25)],
      [0.55, theme.arms[1][1], 0.08],
      [1, theme.core, 0],
    ]) +
    radial(`${uid}-glow-b`, width - minD * 0.2, height * 0.85, minD * 0.7, [
      [0, theme.arms[2][0], bn.glowSecondaryOpacity],
      [1, theme.arms[2][0], 0],
    ]) +
    radial(`${uid}-glow-c`, minD * 0.15, height * 0.1, minD * 0.6, [
      [0, theme.arms[0][0], f(bn.glowSecondaryOpacity * 0.7)],
      [1, theme.arms[0][0], 0],
    ]) +
    radial(`${uid}-vig`, width / 2, height / 2, Math.max(width, height) * 0.7, [
      [0.55, '#000000', 0],
      [1, '#000000', 0.45],
    ]) +
    mark.defs;

  const rings = bn.showRings
    ? `<g fill="none" stroke="#FFFFFF">` +
      `<circle cx="${f(mx)}" cy="${f(my)}" r="${f(markSize * 0.66)}" stroke-width="${f(sw * 1.4)}" stroke-opacity="${f(bn.ringOpacity * 1.3)}"/>` +
      `<circle cx="${f(mx)}" cy="${f(my)}" r="${f(markSize * 0.95)}" stroke-width="${f(sw)}" stroke-opacity="${f(bn.ringOpacity)}" stroke-dasharray="${f(sw * 7)} ${f(sw * 9)}"/>` +
      `<circle cx="${f(mx)}" cy="${f(my)}" r="${f(markSize * 1.35)}" stroke-width="${f(sw)}" stroke-opacity="${f(bn.ringOpacity * 0.65)}"/>` +
      `</g>`
    : '';

  const body =
    `<rect width="${width}" height="${height}" fill="url(#${uid}-bg)"/>` +
    `<rect width="${width}" height="${height}" fill="url(#${uid}-glow-c)"/>` +
    `<rect width="${width}" height="${height}" fill="url(#${uid}-glow-b)"/>` +
    `<rect width="${width}" height="${height}" fill="url(#${uid}-glow-a)"/>` +
    rings +
    mark.group +
    `<rect width="${width}" height="${height}" fill="url(#${uid}-vig)"/>`;

  return wrapSvg(width, height, `0 0 ${width} ${height}`, body, defs);
}

/** Builds widescreen social / hero brand banners (`1280x640`, `1920x1080`, `2400x1200`, `3840x2160`) driven by `rendering.banner`. */
function buildBanner(theme, uid, { width, height, showPlatformPill }, rendering) {
  const bn = rendering.banner;
  const markCfg = rendering.mark;
  const fontAttr = escapeXml(rendering.typography.fontFamily);
  const layers = buildMarkLayers(theme, `${uid}-m`, markCfg.scale, markCfg);
  const k = Math.min(width / 1280, height / 640);
  const includePill = showPlatformPill ?? bn.showPlatformPill;

  const markSize = 350 * k;
  const markScale = markSize / 1024;
  const visibleMarkW = 643 * markScale;
  const headlineFs = 114 * k;
  const headlineLs = -3 * k;
  const family = rendering.typography.fontFamily;
  const headlineEstW = measureTextPx(bn.headline, headlineFs, { weight: 700, letterSpacing: headlineLs, family });
  const showSubtitle = bn.showSubtitle && Boolean(bn.subtitle);
  const subtitleFs = 38 * k;
  const subtitleLs = -0.4 * k;
  const subtitleEstW = showSubtitle
    ? measureTextPx(bn.subtitle, subtitleFs, { weight: 600, letterSpacing: subtitleLs, family })
    : 0;
  const taglineFs = 22 * k;
  const taglineEstW = bn.tagline ? measureTextPx(bn.tagline, taglineFs, { weight: 400, family }) : 0;

  const platformLine = bn.platforms.join(bn.platformSeparator);
  const pillW = Math.max(240, Math.round(measureTextPx(platformLine, 18, { weight: 600, letterSpacing: 0.8, family }) + 44));
  const alignTargetW = showSubtitle ? Math.max(subtitleEstW, 240 * k) : Math.max(taglineEstW, 260 * k);
  const barW = Math.max(240 * k, Math.min(headlineEstW, Math.max(alignTargetW, includePill && platformLine ? pillW * k : 0)));
  const colW = Math.max(headlineEstW, subtitleEstW, taglineEstW, barW);

  const lockupGap = 122 * k;
  const totalLockupW = visibleMarkW + lockupGap + colW;
  const leftMargin = Math.max(84 * k, (width - totalLockupW) * 0.5);
  const markCx = leftMargin + (CX - 181) * markScale;
  const markTx = markCx - CX * markScale;
  const markTy = height * 0.49 - CY * markScale;
  const tx = leftMargin + visibleMarkW + lockupGap - 5 * k;
  const barX = tx + 4 * k;

  const defs =
    lin(`${uid}-bg`, 0, 0, width, height, [
      [0, theme.tileBg[0]],
      [1, theme.tileBg[1]],
    ]) +
    radial(`${uid}-glow-a`, markCx, height * 0.49, 460 * k, [
      [0, theme.core, bn.glowPrimaryOpacity],
      [1, theme.core, 0],
    ]) +
    radial(`${uid}-glow-b`, width - 220 * k, height * 0.65, 420 * k, [
      [0, theme.arms[2][0], bn.glowSecondaryOpacity],
      [1, theme.arms[2][0], 0],
    ]) +
    lin(`${uid}-bar`, barX, 0, barX + barW, 0, [
      [0, theme.arms[0][0]],
      [0.5, theme.arms[1][0]],
      [1, theme.arms[2][0]],
    ]) +
    layers.defs;

  const rings = bn.showRings
    ? `<g opacity="${f(bn.ringOpacity)}" fill="none" stroke="#FFFFFF">` +
      `<circle cx="${f(markCx)}" cy="${f(height * 0.5)}" r="${f(218 * k)}" stroke-width="${f(1.5 * k)}"/>` +
      `<circle cx="${f(markCx)}" cy="${f(height * 0.5)}" r="${f(304 * k)}" stroke-width="${f(1 * k)}" stroke-dasharray="${f(8 * k)} ${f(10 * k)}"/>` +
      `</g>`
    : '';

  const pillTextCol = bn.pillTextColor;
  const renderedPillW = Math.max(pillW * k, barW);

  const headlineY = height * (showSubtitle ? 0.41 : 0.44);
  const barYRatio = showSubtitle ? 0.545 : 0.48;
  const taglineYRatio = showSubtitle ? 0.625 : 0.56;
  const pillYRatio = showSubtitle ? 0.68 : 0.615;

  let extra = '';
  if (showSubtitle) {
    extra += `<text x="${f(barX)}" y="${f(height * 0.50)}" font-family="${fontAttr}" font-size="${f(subtitleFs)}" font-weight="600" letter-spacing="${f(subtitleLs)}" fill="${bn.subtitleColor}">${escapeXml(bn.subtitle)}</text>`;
  }
  if (bn.showAccentBar) {
    extra += `<rect x="${f(barX)}" y="${f(height * barYRatio)}" width="${f(barW)}" height="${f(5 * k)}" rx="${f(2.5 * k)}" fill="url(#${uid}-bar)"/>`;
  }
  if (bn.tagline) {
    extra += `<text x="${f(barX)}" y="${f(height * taglineYRatio)}" font-family="${fontAttr}" font-size="${f(taglineFs)}" font-weight="400" fill="${bn.taglineColor}">${escapeXml(bn.tagline)}</text>`;
  }
  if (includePill && platformLine) {
    extra +=
      `<rect x="${f(barX)}" y="${f(height * pillYRatio)}" width="${f(renderedPillW)}" height="${f(40 * k)}" rx="${f(20 * k)}" fill="#FFFFFF" fill-opacity="0.07" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="${f(1.5 * k)}"/>` +
      `<text x="${f(barX + renderedPillW * 0.5)}" y="${f(height * pillYRatio + 26 * k)}" text-anchor="middle" font-family="${fontAttr}" font-size="${f(18 * k)}" font-weight="600" letter-spacing="${f(0.8 * k)}" fill="${pillTextCol}">${escapeXml(platformLine)}</text>`;
  }
  if (bn.showThemeLabel) {
    const label = `${theme.name}${bn.themeLabelSuffix ? ` ${bn.themeLabelSuffix}` : ''}`;
    const labelFs = 14 * k;
    const labelEstW = measureTextPx(label, labelFs, { weight: 600, family });
    const badgeH = 34 * k;
    const badgeW = Math.max(168 * k, Math.round(74 * k + labelEstW));
    const bx = width - 36 * k - badgeW;
    const by = height - 28 * k - badgeH;
    const cyBadge = by + badgeH * 0.5;
    extra +=
      `<rect x="${f(bx)}" y="${f(by)}" width="${f(badgeW)}" height="${f(badgeH)}" rx="${f(badgeH * 0.5)}" fill="#FFFFFF" fill-opacity="0.06" stroke="#FFFFFF" stroke-opacity="0.14" stroke-width="${f(1.2 * k)}"/>` +
      `<circle cx="${f(bx + 18 * k)}" cy="${f(cyBadge)}" r="${f(4.2 * k)}" fill="${theme.arms[0][0]}"/>` +
      `<circle cx="${f(bx + 31 * k)}" cy="${f(cyBadge)}" r="${f(4.2 * k)}" fill="${theme.arms[1][0]}"/>` +
      `<circle cx="${f(bx + 44 * k)}" cy="${f(cyBadge)}" r="${f(4.2 * k)}" fill="${theme.arms[2][0]}"/>` +
      `<text x="${f(bx + 58 * k)}" y="${f(cyBadge + 4.8 * k)}" font-family="${fontAttr}" font-size="${f(labelFs)}" font-weight="600" fill="#CBD5E1">${escapeXml(label)}</text>`;
  }

  const body =
    `<rect width="${width}" height="${height}" fill="url(#${uid}-bg)"/>` +
    `<rect width="${width}" height="${height}" fill="url(#${uid}-glow-a)"/>` +
    `<rect width="${width}" height="${height}" fill="url(#${uid}-glow-b)"/>` +
    rings +
    `<g transform="translate(${f(markTx)} ${f(markTy)}) scale(${f(markScale)})">${layers.group}</g>` +
    `<text x="${f(tx)}" y="${f(headlineY)}" font-family="${fontAttr}" font-size="${f(headlineFs)}" font-weight="700" letter-spacing="${f(headlineLs)}" fill="${bn.headlineColor}">${escapeXml(bn.headline)}</text>` +
    extra;

  return wrapSvg(width, height, `0 0 ${width} ${height}`, body, defs);
}

/**
 * Builds ultra-wide Reddit community banners (`1072x128` Desktop, `1080x128` Mobile)
 * with strictly centered safe-zone lockups so wide/mobile crops never clip the mark or wordmark.
 */
function buildRedditBanner(theme, uid, { width, height, variant = 'desktop' }, rendering) {
  const bn = rendering.banner;
  const markCfg = rendering.mark;
  const fontAttr = escapeXml(rendering.typography.fontFamily);
  const layers = buildMarkLayers(theme, `${uid}-m`, markCfg.scale, markCfg);
  const isDesktop = variant === 'desktop';
  const k = height / 128;

  const headline = bn.headline;
  const subtitle = bn.showSubtitle ? bn.subtitle : '';
  const tagline = bn.tagline;
  const platformLine = bn.platforms.join(bn.platformSeparator);

  const defs =
    lin(`${uid}-bg`, 0, 0, width, height, [
      [0, theme.tileBg[0]],
      [1, theme.tileBg[1]],
    ]) +
    lin(`${uid}-horizon`, 0, 0, width, 0, [
      [0, theme.arms[0][0], 0],
      [0.25, theme.arms[0][0], 0.16],
      [0.5, theme.arms[1][0], 0.24],
      [0.75, theme.arms[2][0], 0.16],
      [1, theme.arms[2][0], 0],
    ]) +
    radial(`${uid}-glow-c`, width * 0.42, height * 0.5, 290 * k, [
      [0, theme.core, bn.glowPrimaryOpacity],
      [1, theme.core, 0],
    ]) +
    radial(`${uid}-glow-r`, width * 0.65, height * 0.52, 260 * k, [
      [0, theme.arms[2][0], bn.glowSecondaryOpacity],
      [1, theme.arms[2][0], 0],
    ]) +
    layers.defs;

  let lockupDefs = '';
  let lockupSvg = '';
  const markSize = 68 * k;
  const markScale = markSize / 1024;
  const visibleMarkW = 643 * markScale;
  const markGap = (isDesktop ? 16 : 15) * k;

  const titleFs = (subtitle ? 40 : 44) * k;
  const titleLs = (subtitle ? -1.4 : -1.5) * k;
  const subFs = 16.5 * k;
  const tagFs = (isDesktop ? 14.5 : 15) * k;
  const pillFs = (isDesktop ? 12 : 12.5) * k;

  const family = rendering.typography.fontFamily;
  const headlineW = measureTextPx(headline, titleFs, { weight: 700, letterSpacing: titleLs, family });
  const subtitleW = subtitle ? measureTextPx(subtitle, subFs, { weight: 600, letterSpacing: -0.2 * k, family }) : 0;
  const leftTextW = Math.max(headlineW, subtitleW);
  const leftW = visibleMarkW + markGap + leftTextW;

  const pillW = platformLine
    ? Math.max(156 * k, measureTextPx(platformLine, pillFs, { weight: 600, letterSpacing: 0.5 * k, family }) + 34 * k)
    : 0;
  const tagW = tagline ? measureTextPx(tagline, tagFs, { weight: 500, family }) : 0;
  const midW = Math.max(pillW, tagW);
  const hasMid = midW > 0;
  const divGap = (isDesktop ? 20 : 18) * k;

  const showThemeCard = isDesktop && bn.showThemeLabel;
  const themeLabel = `0${theme.index} · ${theme.name}`;
  const themeLabelFs = 12 * k;
  const themeCardW = showThemeCard
    ? Math.max(134 * k, Math.round(measureTextPx(themeLabel, themeLabelFs, { weight: 600, family }) + 34 * k))
    : 0;
  const themeGap = showThemeCard ? 20 * k : 0;

  const totalW =
    leftW +
    (hasMid ? divGap * 2 + midW : 0) +
    (showThemeCard ? themeGap * 2 + themeCardW : 0);

  const x0 = (width - totalW) * 0.5;
  const markCx = x0 + (CX - 181) * markScale;
  const markCy = height * 0.5;
  const markTx = markCx - CX * markScale;
  const markTy = markCy - CY * markScale;
  const txLeft = x0 + visibleMarkW + markGap;
  const barX = txLeft + 1 * k;
  const barW = subtitle ? Math.max(subtitleW, headlineW - 2 * k) : headlineW;

  lockupDefs += lin(`${uid}-bar`, barX, 0, barX + barW, 0, [
    [0, theme.arms[0][0]],
    [0.5, theme.arms[1][0]],
    [1, theme.arms[2][0]],
  ]);

  if (bn.showRings) {
    lockupSvg +=
      `<g opacity="${f(bn.ringOpacity)}" fill="none" stroke="#FFFFFF">` +
      `<circle cx="${f(markCx)}" cy="${f(markCy)}" r="${f(40 * k)}" stroke-width="${f(1.2 * k)}"/>` +
      `<circle cx="${f(markCx)}" cy="${f(markCy)}" r="${f(55 * k)}" stroke-width="${f(0.9 * k)}" stroke-dasharray="${f(4.5 * k)} ${f(5.5 * k)}"/>` +
      `</g>`;
  }

  lockupSvg +=
    `<g transform="translate(${f(markTx)} ${f(markTy)}) scale(${f(markScale)})">${layers.group}</g>` +
    `<text x="${f(txLeft)}" y="${f((subtitle ? 58 : 71) * k)}" font-family="${fontAttr}" font-size="${f(titleFs)}" font-weight="700" letter-spacing="${f(titleLs)}" fill="${bn.headlineColor}">${escapeXml(headline)}</text>` +
    (subtitle
      ? `<text x="${f(barX)}" y="${f(81 * k)}" font-family="${fontAttr}" font-size="${f(subFs)}" font-weight="600" letter-spacing="${f(-0.2 * k)}" fill="${bn.subtitleColor}">${escapeXml(subtitle)}</text>`
      : '') +
    (bn.showAccentBar
      ? `<rect x="${f(barX)}" y="${f((subtitle ? 92 : 83) * k)}" width="${f(barW)}" height="${f((subtitle ? 3.5 : 4) * k)}" rx="${f(2 * k)}" fill="url(#${uid}-bar)"/>`
      : '');

  let cursorX = x0 + leftW;
  if (hasMid) {
    const divX = cursorX + divGap;
    const rx0 = divX + divGap;
    const pillCol = bn.pillTextColor;
    const alignedPillW = Math.max(pillW, tagW);
    const pillH = (isDesktop ? 28 : 29) * k;
    lockupSvg += `<line x1="${f(divX)}" y1="${f(29 * k)}" x2="${f(divX)}" y2="${f(99 * k)}" stroke="#FFFFFF" stroke-opacity="0.14" stroke-width="${f(1.2 * k)}"/>`;
    if (tagline) {
      const tagY = bn.showPlatformPill && platformLine ? 50 * k : 68 * k;
      lockupSvg += `<text x="${f(rx0)}" y="${f(tagY)}" font-family="${fontAttr}" font-size="${f(tagFs)}" font-weight="500" fill="${bn.taglineColor}">${escapeXml(tagline)}</text>`;
    }
    if (bn.showPlatformPill && platformLine) {
      const pillY = tagline ? 64 * k : 50 * k;
      lockupSvg +=
        `<rect x="${f(rx0)}" y="${f(pillY)}" width="${f(alignedPillW)}" height="${f(pillH)}" rx="${f(pillH * 0.5)}" fill="#FFFFFF" fill-opacity="0.07" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="${f(1.2 * k)}"/>` +
        `<text x="${f(rx0 + alignedPillW * 0.5)}" y="${f(pillY + (isDesktop ? 18.2 : 18.8) * k)}" text-anchor="middle" font-family="${fontAttr}" font-size="${f(pillFs)}" font-weight="600" letter-spacing="${f(0.5 * k)}" fill="${pillCol}">${escapeXml(platformLine)}</text>`;
    }
    cursorX = rx0 + midW;
  }

  if (showThemeCard) {
    const div2X = cursorX + themeGap;
    const cardX = div2X + themeGap;
    const cardH = 56 * k;
    const cardY = (height - cardH) * 0.5;
    const barSpan = 28 * k;
    const barGap = 5 * k;
    const barsStart = cardX + (themeCardW - (barSpan * 3 + barGap * 2)) * 0.5;
    const barY = cardY + 15 * k;
    lockupSvg +=
      `<line x1="${f(div2X)}" y1="${f(29 * k)}" x2="${f(div2X)}" y2="${f(99 * k)}" stroke="#FFFFFF" stroke-opacity="0.12" stroke-width="${f(1.2 * k)}"/>` +
      `<rect x="${f(cardX)}" y="${f(cardY)}" width="${f(themeCardW)}" height="${f(cardH)}" rx="${f(12 * k)}" fill="#FFFFFF" fill-opacity="0.05" stroke="#FFFFFF" stroke-opacity="0.13" stroke-width="${f(1.2 * k)}"/>` +
      `<rect x="${f(barsStart)}" y="${f(barY)}" width="${f(barSpan)}" height="${f(5 * k)}" rx="${f(2.5 * k)}" fill="${theme.arms[0][0]}"/>` +
      `<rect x="${f(barsStart + barSpan + barGap)}" y="${f(barY)}" width="${f(barSpan)}" height="${f(5 * k)}" rx="${f(2.5 * k)}" fill="${theme.arms[1][0]}"/>` +
      `<rect x="${f(barsStart + (barSpan + barGap) * 2)}" y="${f(barY)}" width="${f(barSpan)}" height="${f(5 * k)}" rx="${f(2.5 * k)}" fill="${theme.arms[2][0]}"/>` +
      `<text x="${f(cardX + themeCardW * 0.5)}" y="${f(cardY + 41 * k)}" text-anchor="middle" font-family="${fontAttr}" font-size="${f(themeLabelFs)}" font-weight="600" fill="#CBD5E1">${escapeXml(themeLabel)}</text>`;
  }

  const body =
    `<rect width="${width}" height="${height}" fill="url(#${uid}-bg)"/>` +
    `<rect width="${width}" height="${height}" fill="url(#${uid}-glow-c)"/>` +
    `<rect width="${width}" height="${height}" fill="url(#${uid}-glow-r)"/>` +
    `<rect x="0" y="${f(height - 2 * k)}" width="${width}" height="${f(2 * k)}" fill="url(#${uid}-horizon)"/>` +
    lockupSvg;

  return wrapSvg(width, height, `0 0 ${width} ${height}`, body, defs + lockupDefs);
}

/**
 * Generates the complete vector asset map for one theme using `rendering` tokens.
 */
export function buildBrandSvgs(theme, rendering) {
  const uid = `sucrose-${theme.id}`;
  const markCfg = rendering.mark;

  const markLayers = buildMarkLayers(theme, `${uid}-mark`, markCfg.scale, markCfg);
  const mark = wrapSvg(1024, 1024, '0 0 1024 1024', markLayers.group, markLayers.defs);

  const smallLayers = buildMarkLayers(theme, `${uid}-fav`, markCfg.scale * markCfg.smallScaleMultiplier, markCfg);
  const favicon = wrapSvg(1024, 1024, '0 0 1024 1024', smallLayers.group, smallLayers.defs);

  const tile = buildAppIconLayers(theme, `${uid}-tile`, markCfg);
  const appIcon = wrapSvg(1024, 1024, '0 0 1024 1024', tile.group, tile.defs);

  const [sw, sh] = rendering.banner.socialSize;
  const [hw, hh] = rendering.banner.heroSize;
  const [rdw, rdh] = rendering.banner.redditDesktopSizes[0];
  const [rmw, rmh] = rendering.banner.redditMobileSizes[0];

  return {
    mark,
    appIcon,
    favicon,
    wordmarkHorizontalLight: buildWordmark(theme, `${uid}-whl`, { layout: 'horizontal', mode: 'light' }, rendering),
    wordmarkHorizontalDark: buildWordmark(theme, `${uid}-whd`, { layout: 'horizontal', mode: 'dark' }, rendering),
    wordmarkStackedLight: buildWordmark(theme, `${uid}-wsl`, { layout: 'stacked', mode: 'light' }, rendering),
    wordmarkStackedDark: buildWordmark(theme, `${uid}-wsd`, { layout: 'stacked', mode: 'dark' }, rendering),
    bannerSocial: buildBanner(theme, `${uid}-bs`, { width: sw, height: sh }, rendering),
    bannerHero: buildBanner(theme, `${uid}-bh`, { width: hw, height: hh }, rendering),
    bannerRedditDesktop: buildRedditBanner(theme, `${uid}-brd`, { width: rdw, height: rdh, variant: 'desktop' }, rendering),
    bannerRedditMobile: buildRedditBanner(theme, `${uid}-brm`, { width: rmw, height: rmh, variant: 'mobile' }, rendering),
  };
}

/**
 * Generates a pure-vector overview contact sheet for all configured themes.
 */
export function buildOverviewSvg(themes, rendering) {
  const ov = rendering.overview;
  const markCfg = rendering.mark;
  const cols = ov.columns;
  const cellW = 480;
  const cellH = 384;
  const showHeader = ov.showHeader === true;
  const topY = showHeader ? 112 : 0;
  const width = cols * cellW;
  const height = topY + Math.ceil(themes.length / cols) * cellH;
  const fontAttr = escapeXml(rendering.typography.fontFamily);

  let defs = '';
  let body = `<rect width="${width}" height="${height}" fill="${ov.canvasBg}"/>`;
  if (showHeader) {
    body +=
      `<rect x="0" y="0" width="${width}" height="${topY}" fill="${ov.headerBg}"/>` +
      `<rect x="0" y="${topY - 1}" width="${width}" height="1" fill="#1E293B"/>` +
      `<text x="40" y="48" font-family="${fontAttr}" font-size="26" font-weight="700" fill="#F8FAFC">${escapeXml(ov.headerTitle)}</text>` +
      `<text x="40" y="80" font-family="${fontAttr}" font-size="15" font-weight="500" fill="#94A3B8">${escapeXml(ov.headerSubtitle)}</text>`;
  }

  const smallScale = markCfg.scale * markCfg.smallScaleMultiplier;

  themes.forEach((t, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = col * cellW;
    const y = topY + row * cellH;
    const dark = (col + row) % 2 === 1;
    const prefix = `ov-${t.id}`;

    const mark = buildMarkLayers(t, `${prefix}-m`, markCfg.scale, markCfg);
    const tile = buildAppIconLayers(t, `${prefix}-t`, markCfg);
    const s36 = buildMarkLayers(t, `${prefix}-s36`, smallScale, markCfg);
    const s20 = buildMarkLayers(t, `${prefix}-s20`, smallScale, markCfg);
    defs += mark.defs + tile.defs + s36.defs + s20.defs;

    body += `<rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" fill="${dark ? ov.darkCellBg : ov.lightCellBg}"/>`;
    body += `<text x="${x + 28}" y="${y + 40}" font-family="${fontAttr}" font-size="19" font-weight="700" fill="${dark ? '#F8FAFC' : '#0F172A'}">${escapeXml(`0${t.index}. ${t.name}`)}</text>`;
    body += `<text x="${x + 28}" y="${y + 63}" font-family="${fontAttr}" font-size="13" font-weight="500" fill="${dark ? '#94A3B8' : '#475569'}">${escapeXml(t.role)}</text>`;

    body += `<g transform="translate(${x + 36} ${y + 88}) scale(${f(216 / 1024)})">${mark.group}</g>`;
    body += `<g transform="translate(${x + 292} ${y + 106}) scale(${f(132 / 1024)})">${tile.group}</g>`;
    body += `<g transform="translate(${x + 312} ${y + 260}) scale(${f(36 / 1024)})">${s36.group}</g>`;
    body += `<g transform="translate(${x + 368} ${y + 268}) scale(${f(20 / 1024)})">${s20.group}</g>`;

    for (let i = 0; i < 3; i++) {
      const bx = x + 28 + i * 144;
      body += `<rect x="${bx}" y="${y + 328}" width="64" height="10" rx="4" fill="${t.arms[i][0]}"/>`;
      body += `<rect x="${bx + 68}" y="${y + 328}" width="64" height="10" rx="4" fill="${t.arms[i][1]}"/>`;
      body += `<text x="${bx}" y="${y + 356}" font-family="${fontAttr}" font-size="11" font-weight="600" fill="${dark ? '#94A3B8' : '#475569'}">${escapeXml(`${t.arms[i][0]} · ${t.arms[i][1]}`)}</text>`;
    }
  });

  return wrapSvg(width, height, `0 0 ${width} ${height}`, body, defs);
}

const GITHUB_OCTOCAT_PATH =
  'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12';

const SOURCEFORGE_PATH =
  'M9.998 1.4648c-.088 0-.1761.0395-.2402.1036L.1016 11.2148c-.1361.1281-.1361.3444 0 .4805l9.1523 9.1348c.064.072.1522.1054.2402.1054.0881 0 .1743-.0414.2383-.1054l1.3692-1.3848c.136-.128.136-.3444 0-.4805l-7.172-7.1738a.4682.4682 0 010-.664l9.0782-9.0782c.1201-.12.1123-.2728.0723-.377-.04-.096-.1444-.207-.3125-.207H9.998zm4.5313 1.5918c-.088 0-.1762.0415-.2402.1055l-1.3926 1.3926c-.1361.128-.1361.3444 0 .4805l7.1719 7.1816c.088.088.1367.208.1367.3281 0 .1201-.0487.24-.1367.3281l-9.0782 9.0782c-.12.12-.1123.2728-.0722.377.04.096.1443.207.3125.207v-.0079H14c.088 0 .1762-.0316.2402-.0957l9.6563-9.6543c.072-.064.1035-.1521.1035-.2402 0-.088-.0395-.1762-.1035-.2402l-9.127-9.1348c-.064-.072-.1521-.1055-.2402-.1055zM11.4336 6.213c-.1125.005-.2164.1007-.211.2383.1442 2.2176-2.6425 2.7635-2.6425 6.246v.0235c0 2.1216 1.6026 3.8418 3.58 3.8418 1.9775 0 3.5782-1.7202 3.5782-3.8418v-.0234c0-.9848-.3679-1.9225-.7442-2.627-.072-.136-.2896-.087-.2656.041.6725 2.9943-1.0156 4.8507-1.0156 2.545 0-3.931-1.3943-5.7162-2.1309-6.3887a.2072.2072 0 00-.1484-.0547Z';

/** Shrinks `baseFs` proportionally (down to `minFs`) until the measured text fits `maxWidth`. */
function fitFontSize(str, baseFs, maxWidth, minFs, textOpts = {}) {
  const width = measureTextPx(str, baseFs, textOpts);
  if (width <= maxWidth || width === 0) return baseFs;
  return Math.max(minFs, baseFs * (maxWidth / width));
}

function renderProviderIcon(iconKind, cx, cy, size, inkColor, theme, uid, markCfg, dark = true) {
  if (iconKind === 'github') {
    const s = size / 24;
    return {
      defs: '',
      group: `<path d="${GITHUB_OCTOCAT_PATH}" transform="translate(${f(cx - 12 * s)} ${f(cy - 12 * s)}) scale(${f(s)})" fill="${inkColor}"/>`,
    };
  }
  if (iconKind === 'sourceforge') {
    const s = size / 24;
    return {
      defs: '',
      group: `<path d="${SOURCEFORGE_PATH}" transform="translate(${f(cx - 12 * s)} ${f(cy - 12 * s)}) scale(${f(s)})" fill="#FF6600"/>`,
    };
  }
  if (iconKind === 'microsoft') {
    const gap = size * 0.075;
    const sq = (size - gap) * 0.5;
    const x0 = cx - size * 0.5;
    const y0 = cy - size * 0.5;
    const x1 = x0 + sq + gap;
    const y1 = y0 + sq + gap;
    return {
      defs: '',
      group:
        `<g>` +
        `<rect x="${f(x0)}" y="${f(y0)}" width="${f(sq)}" height="${f(sq)}" fill="#F25022"/>` +
        `<rect x="${f(x1)}" y="${f(y0)}" width="${f(sq)}" height="${f(sq)}" fill="#7FBA00"/>` +
        `<rect x="${f(x0)}" y="${f(y1)}" width="${f(sq)}" height="${f(sq)}" fill="#00A4EF"/>` +
        `<rect x="${f(x1)}" y="${f(y1)}" width="${f(sq)}" height="${f(sq)}" fill="#FFB900"/>` +
        `</g>`,
    };
  }
  // Official website (`sucrose`): themed Soft Glass web globe paired with the right-hand Kinetic Notch stamp
  const r = size * 0.43;
  const sw = size * 0.052;
  const stopIdx = dark ? 0 : 1;
  const cA = theme.arms[0][stopIdx];
  const cB = theme.arms[1][stopIdx];
  const cC = theme.arms[2][stopIdx];
  const gDefs =
    lin(`${uid}-web-grad`, cx - r, cy - r, cx + r, cy + r, [
      [0, cA],
      [0.52, cB],
      [1, cC],
    ]) +
    radial(`${uid}-web-fill`, cx - r * 0.25, cy - r * 0.25, r * 1.45, [
      [0, cA, dark ? 0.28 : 0.16],
      [0.65, cB, dark ? 0.14 : 0.08],
      [1, cC, dark ? 0.06 : 0.04],
    ]);
  const latY = r * 0.48;
  const latX = r * 0.875;
  const latSag = r * 0.14;
  return {
    defs: gDefs,
    group:
      `<g>` +
      `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="url(#${uid}-web-fill)"/>` +
      `<g fill="none" stroke="url(#${uid}-web-grad)" stroke-width="${f(sw)}" stroke-linecap="round" stroke-linejoin="round">` +
      `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}"/>` +
      `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(r * 0.46)}" ry="${f(r)}"/>` +
      `<line x1="${f(cx - r)}" y1="${f(cy)}" x2="${f(cx + r)}" y2="${f(cy)}"/>` +
      `<path d="M${f(cx - latX)} ${f(cy - latY)} Q${f(cx)} ${f(cy - latY + latSag)} ${f(cx + latX)} ${f(cy - latY)}"/>` +
      `<path d="M${f(cx - latX)} ${f(cy + latY)} Q${f(cx)} ${f(cy + latY - latSag)} ${f(cx + latX)} ${f(cy + latY)}"/>` +
      `</g>` +
      `</g>`,
  };
}

/**
 * Generates a localized Sucrose-branded store/download badge SVG (`dark` or `light`)
 * using theme gradients, border glow, optional Kinetic Notch emblem, and BCP-47 text config.
 */
export function buildStoreBadgeSvg(theme, { providerId, providerCfg, locale, entry, mode }, rendering) {
  const bCfg = rendering.badges;
  const markCfg = rendering.mark;
  const [W, H] = bCfg.size;
  const k = Math.min(W / 500, H / 148);
  const rx = bCfg.radius * k;
  const dark = mode === 'dark';
  const uid = `b-${theme.id}-${providerId}-${locale}-${mode}`;
  const family = bCfg.fontFamily;
  const fontAttr = escapeXml(family);

  const bgStops = dark ? theme.tileBg : ['#FFFFFF', '#F3F6FB'];
  const ink = dark ? '#F8FAFC' : '#0F172A';
  const subInk = dark ? '#CBD5E1' : '#475569';
  const borderOp = dark ? bCfg.borderOpacity : Math.min(1, bCfg.borderOpacity + 0.12);
  const glowOp = dark ? bCfg.glowOpacity : bCfg.glowOpacity * 0.55;

  const iconCx = 62 * k;
  const iconCy = H * 0.5;
  const pIcon = renderProviderIcon(providerCfg.icon, iconCx, iconCy, 62 * k, ink, theme, uid, markCfg, dark);

  let sMarkDefs = '';
  let sMarkGroup = '';
  if (bCfg.showSucroseMark) {
    const discCx = W - 56 * k;
    const discCy = H * 0.5;
    const discR = 29 * k;
    const s = (44 * k) / 1024;
    const markLayers = buildMarkLayers(theme, `${uid}-sm`, markCfg.scale * markCfg.smallScaleMultiplier, markCfg);
    sMarkDefs = markLayers.defs;
    sMarkGroup =
      `<circle cx="${f(discCx)}" cy="${f(discCy)}" r="${f(discR)}" fill="${dark ? '#FFFFFF' : '#0F172A'}" fill-opacity="${dark ? '0.05' : '0.04'}" stroke="url(#${uid}-rim)" stroke-opacity="0.45" stroke-width="${f(1.25 * k)}"/>` +
      `<g transform="translate(${f(discCx - CX * s)} ${f(discCy - CY * s)}) scale(${f(s)})">${markLayers.group}</g>`;
  }

  const defs =
    lin(`${uid}-bg`, 0, 0, 0, H, [
      [0, bgStops[0]],
      [1, bgStops[1]],
    ]) +
    lin(`${uid}-rim`, 0, 0, W, H, [
      [0, theme.arms[0][0]],
      [0.5, theme.arms[1][0]],
      [1, theme.arms[2][0]],
    ]) +
    lin(`${uid}-spine`, 0, H * 0.22, 0, H * 0.78, [
      [0, theme.arms[0][0]],
      [0.5, theme.arms[1][0]],
      [1, theme.arms[2][0]],
    ]) +
    radial(`${uid}-glow`, iconCx + 14 * k, iconCy, 115 * k, [
      [0, theme.core, glowOp],
      [1, theme.core, 0],
    ]) +
    `<clipPath id="${uid}-clip"><rect x="${f(2 * k)}" y="${f(2 * k)}" width="${f(W - 4 * k)}" height="${f(H - 4 * k)}" rx="${f(rx)}"/></clipPath>` +
    pIcon.defs +
    sMarkDefs;

  const spine = bCfg.showAccentBar
    ? `<rect x="${f(112 * k)}" y="${f(H * 0.24)}" width="${f(4 * k)}" height="${f(H * 0.52)}" rx="${f(2 * k)}" fill="url(#${uid}-spine)"/>`
    : '';

  const textX = (bCfg.showAccentBar ? 132 : 114) * k;
  const maxTextW = (bCfg.showSucroseMark ? W - 102 * k : W - 26 * k) - textX;
  const titleStr = entry.title;
  const capStr = entry.caption;

  let textSvg = '';
  if (entry.titleFirst) {
    const tFs = fitFontSize(titleStr, 31 * k, maxTextW, 19 * k, { weight: 700, letterSpacing: -0.4 * k, family });
    const cFs = fitFontSize(capStr, 20 * k, maxTextW, 14 * k, { weight: 500, family });
    textSvg =
      `<text x="${f(textX)}" y="${f(H * 0.45)}" font-family="${fontAttr}" font-size="${f(tFs)}" font-weight="700" letter-spacing="${f(-0.4 * k)}" fill="${ink}">${escapeXml(titleStr)}</text>` +
      `<text x="${f(textX)}" y="${f(H * 0.71)}" font-family="${fontAttr}" font-size="${f(cFs)}" font-weight="500" fill="${subInk}">${escapeXml(capStr)}</text>`;
  } else {
    const cFs = fitFontSize(capStr, 18.5 * k, maxTextW, 13 * k, { weight: 500, family });
    const tFs = fitFontSize(titleStr, 33 * k, maxTextW, 20 * k, { weight: 700, letterSpacing: -0.5 * k, family });
    textSvg =
      `<text x="${f(textX)}" y="${f(H * 0.37)}" font-family="${fontAttr}" font-size="${f(cFs)}" font-weight="500" fill="${subInk}">${escapeXml(capStr)}</text>` +
      `<text x="${f(textX)}" y="${f(H * 0.68)}" font-family="${fontAttr}" font-size="${f(tFs)}" font-weight="700" letter-spacing="${f(-0.5 * k)}" fill="${ink}">${escapeXml(titleStr)}</text>`;
  }

  const body =
    `<g clip-path="url(#${uid}-clip)">` +
    `<rect x="${f(2 * k)}" y="${f(2 * k)}" width="${f(W - 4 * k)}" height="${f(H - 4 * k)}" rx="${f(rx)}" fill="url(#${uid}-bg)"/>` +
    `<rect x="${f(2 * k)}" y="${f(2 * k)}" width="${f(W - 4 * k)}" height="${f(H - 4 * k)}" rx="${f(rx)}" fill="url(#${uid}-glow)"/>` +
    pIcon.group +
    spine +
    textSvg +
    sMarkGroup +
    `</g>` +
    `<rect x="${f(2 * k)}" y="${f(2 * k)}" width="${f(W - 4 * k)}" height="${f(H - 4 * k)}" rx="${f(rx)}" fill="none" stroke="url(#${uid}-rim)" stroke-opacity="${f(borderOp)}" stroke-width="${f(2.4 * k)}"/>`;

  return wrapSvg(W, H, `0 0 ${W} ${H}`, body, defs);
}

/**
 * Generates a full-bleed square dark-canvas Box Art / Store Tile SVG for Microsoft Partner Center.
 * Uses square outer bounds (`rx=0`) so Storefront rounding applies cleanly without double-cropped corners.
 */
export function buildMicrosoftStoreTileSvg(theme, size = 1080, rendering) {
  const bn = rendering.banner;
  const markCfg = rendering.mark;
  const uid = `ms-${theme.id}-tile`;
  const mx = size * 0.5;
  const my = size * 0.5;
  const markSize = size * 0.62;
  const scene = buildSceneCanvas(theme, uid, size, size, mx, my, markSize, bn);
  const placed = placeCenteredMark(theme, uid, mx, my, markSize, markCfg);
  return wrapSvg(size, size, `0 0 ${size} ${size}`, scene.backdrop + placed.group, scene.defs + placed.defs);
}

/**
 * Generates aspect-tuned (non-stretched) Microsoft Store Partner Center artwork SVGs
 * in either `clean` (text-free storefront safe zone) or `branded` (typographic lockup) mode.
 */
export function buildMicrosoftStoreSceneSvg(theme, { width, height, layout, variant }, rendering) {
  const bn = rendering.banner;
  const msCfg = rendering.microsoftStore;
  const markCfg = rendering.mark;
  const family = rendering.typography.fontFamily;
  const fontAttr = escapeXml(family);
  const uid = `ms-${theme.id}-${width}x${height}-${variant}`;
  const isClean = variant === 'clean';

  if (layout === 'hero' && !isClean) {
    return buildBanner(
      theme,
      uid,
      { width, height, showPlatformPill: Boolean(bn.showPlatformPill && msCfg.includePlatformPill) },
      rendering
    );
  }

  let mx = width * 0.5;
  let my = height * 0.5;
  let markSize = Math.min(width, height) * 0.56;

  if (layout === 'hero') {
    my = height * 0.47;
    markSize = height * 0.54;
  } else if (layout === 'portrait-poster') {
    my = isClean ? height * 0.43 : height * 0.34;
    markSize = isClean ? width * 0.56 : Math.min(width * 0.48, height * 0.33);
  } else if (layout === 'box-landscape') {
    my = isClean ? height * 0.49 : height * 0.33;
    markSize = isClean ? height * 0.56 : height * 0.40;
  } else if (layout === 'compact-wide') {
    mx = isClean ? width * 0.5 : width * 0.255;
    my = height * 0.5;
    markSize = isClean ? height * 0.62 : height * 0.54;
  }

  const scene = buildSceneCanvas(theme, uid, width, height, mx, my, markSize, bn);
  const placed = placeCenteredMark(theme, uid, mx, my, markSize, markCfg);

  let textBody = '';
  if (!isClean && layout === 'compact-wide') {
    const tx = width * 0.425;
    const maxW = width * 0.50;
    const hFs = fitFontSize(bn.headline, height * 0.28, maxW, 24, { weight: 700, letterSpacing: -width * 0.003, family });
    const sFs = fitFontSize(bn.subtitle, height * 0.095, maxW, 12, { weight: 600, family });
    textBody =
      `<text x="${f(tx)}" y="${f(height * 0.50)}" font-family="${fontAttr}" font-size="${f(hFs)}" font-weight="700" letter-spacing="${f(-width * 0.003)}" fill="${bn.headlineColor}">${escapeXml(bn.headline)}</text>` +
      (bn.subtitle
        ? `<text x="${f(tx + 2)}" y="${f(height * 0.67)}" font-family="${fontAttr}" font-size="${f(sFs)}" font-weight="600" fill="${bn.subtitleColor}">${escapeXml(bn.subtitle)}</text>`
        : '') +
      (bn.showAccentBar
        ? `<rect x="${f(tx + 2)}" y="${f(height * 0.745)}" width="${f(width * 0.20)}" height="3" rx="1.5" fill="url(#${uid}-bar)"/>`
        : '');
  } else if (!isClean && layout === 'portrait-poster') {
    const cx = width * 0.5;
    const maxW = width * 0.82;
    const hFs = fitFontSize(bn.headline, width * 0.145, maxW, width * 0.08, { weight: 700, letterSpacing: -width * 0.004, family });
    const sFs = fitFontSize(bn.subtitle, width * 0.052, maxW, width * 0.032, { weight: 600, family });
    const tFs = fitFontSize(bn.tagline, width * 0.036, maxW, width * 0.022, { weight: 400, family });
    const barW = width * 0.24;
    const barH = Math.max(3.5, width * 0.005);
    textBody =
      `<text x="${f(cx)}" y="${f(height * 0.615)}" text-anchor="middle" font-family="${fontAttr}" font-size="${f(hFs)}" font-weight="700" letter-spacing="${f(-width * 0.004)}" fill="${bn.headlineColor}">${escapeXml(bn.headline)}</text>` +
      (bn.subtitle
        ? `<text x="${f(cx)}" y="${f(height * 0.682)}" text-anchor="middle" font-family="${fontAttr}" font-size="${f(sFs)}" font-weight="600" fill="${bn.subtitleColor}">${escapeXml(bn.subtitle)}</text>`
        : '') +
      (bn.showAccentBar
        ? `<rect x="${f(cx - barW * 0.5)}" y="${f(height * 0.722)}" width="${f(barW)}" height="${f(barH)}" rx="${f(barH * 0.5)}" fill="url(#${uid}-bar)"/>`
        : '') +
      (bn.tagline
        ? `<text x="${f(cx)}" y="${f(height * 0.792)}" text-anchor="middle" font-family="${fontAttr}" font-size="${f(tFs)}" font-weight="400" fill="${bn.taglineColor}">${escapeXml(bn.tagline)}</text>`
        : '');
  } else if (!isClean && layout === 'box-landscape') {
    const cx = width * 0.5;
    const maxW = width * 0.84;
    const hFs = fitFontSize(bn.headline, width * 0.118, maxW, width * 0.07, { weight: 700, letterSpacing: -width * 0.003, family });
    const sFs = fitFontSize(bn.subtitle, width * 0.038, maxW, width * 0.024, { weight: 600, family });
    const tFs = fitFontSize(bn.tagline, width * 0.026, maxW, width * 0.016, { weight: 400, family });
    const barW = width * 0.22;
    textBody =
      `<text x="${f(cx)}" y="${f(height * 0.685)}" text-anchor="middle" font-family="${fontAttr}" font-size="${f(hFs)}" font-weight="700" letter-spacing="${f(-width * 0.003)}" fill="${bn.headlineColor}">${escapeXml(bn.headline)}</text>` +
      (bn.subtitle
        ? `<text x="${f(cx)}" y="${f(height * 0.765)}" text-anchor="middle" font-family="${fontAttr}" font-size="${f(sFs)}" font-weight="600" fill="${bn.subtitleColor}">${escapeXml(bn.subtitle)}</text>`
        : '') +
      (bn.showAccentBar
        ? `<rect x="${f(cx - barW * 0.5)}" y="${f(height * 0.80)}" width="${f(barW)}" height="5" rx="2.5" fill="url(#${uid}-bar)"/>`
        : '') +
      (bn.tagline
        ? `<text x="${f(cx)}" y="${f(height * 0.875)}" text-anchor="middle" font-family="${fontAttr}" font-size="${f(tFs)}" font-weight="400" fill="${bn.taglineColor}">${escapeXml(bn.tagline)}</text>`
        : '');
  }

  return wrapSvg(width, height, `0 0 ${width} ${height}`, scene.backdrop + placed.group + textBody, scene.defs + placed.defs);
}

/**
 * Builds a single unified `1280x640` GitHub Social Preview banner tailored
 * for `Taiizor/Sucrose-Brand` (`shared/banners/github-social-preview`),
 * driven by `rendering.repoBanner` and `meta.defaultTheme`.
 */
export function buildRepoSocialBannerSvg({ meta, rendering, themes }) {
  const rb = rendering.repoBanner;
  const markCfg = rendering.mark;
  const fontAttr = escapeXml(rendering.typography.fontFamily);
  const [W, H] = rb.size;
  const uid = 'repo-sp';

  // tokens.json validation guarantees meta.defaultTheme names an existing theme.
  const defaultSlug = meta.defaultTheme;
  const heroTheme = themes.find((t) => t.slug === defaultSlug);
  const c0 = heroTheme.arms[0][0];
  const c1 = heroTheme.arms[1][0];
  const c2 = heroTheme.arms[2][0];
  const defCode = String(heroTheme.index).padStart(2, '0');

  const heroLayers = buildMarkLayers(heroTheme, `${uid}-hero`, markCfg.scale, markCfg);

  let defs =
    lin(`${uid}-bg`, 0, 0, W, H, [
      [0, rb.canvasStartColor],
      [0.55, rb.canvasMidColor],
      [1, rb.canvasEndColor],
    ]) +
    radial(`${uid}-glow-l`, 210, 220, 460, [
      [0, c0, 0.2],
      [1, c0, 0],
    ]) +
    radial(`${uid}-glow-r`, 980, 420, 500, [
      [0, c2, 0.22],
      [1, c2, 0],
    ]) +
    lin(`${uid}-bar`, 80, 0, 356, 0, [
      [0, c0],
      [0.5, c1],
      [1, c2],
    ]) +
    lin(`${uid}-card-bg`, 696, 84, 1196, 556, [
      [0, rb.cardStartColor],
      [1, rb.cardEndColor],
    ]) +
    lin(`${uid}-card-rim`, 696, 84, 1196, 556, [
      [0, c0],
      [0.5, c1],
      [1, c2],
    ]) +
    heroLayers.defs;

  let gridLines = '';
  if (rb.showGrid) {
    gridLines = `<g opacity="${f(rb.gridOpacity)}" stroke="#94A3B8" stroke-width="1">`;
    for (let gx = 64; gx < W; gx += 64) {
      gridLines += `<line x1="${gx}" y1="0" x2="${gx}" y2="${H}"/>`;
    }
    for (let gy = 64; gy < H; gy += 64) {
      gridLines += `<line x1="0" y1="${gy}" x2="${W}" y2="${gy}"/>`;
    }
    gridLines += '</g>';
  }

  const heroMarkSize = 122;
  const heroScale = heroMarkSize / 1024;
  const heroMx = 142;
  const heroMy = 236;
  const heroTx = heroMx - CX * heroScale;
  const heroTy = heroMy - CY * heroScale;
  const rings =
    rb.showRings
      ? `<g opacity="0.16" fill="none" stroke="${c0}">` +
        `<circle cx="${heroMx}" cy="${heroMy}" r="74" stroke-width="1.25"/>` +
        `<circle cx="${heroMx}" cy="${heroMy}" r="94" stroke-width="1" stroke-dasharray="5 7"/>` +
        `</g>`
      : '';

  const titleText = rb.title;
  const subtitleText = rb.subtitle;
  const lockup =
    rings +
    `<g transform="translate(${f(heroTx)} ${f(heroTy)}) scale(${f(heroScale)})">${heroLayers.group}</g>` +
    `<text x="234" y="238" font-family="${fontAttr}" font-size="78" font-weight="800" letter-spacing="-2.8" fill="${rb.headlineColor}">${escapeXml(titleText)}</text>` +
    (subtitleText
      ? `<text x="236" y="278" font-family="${fontAttr}" font-size="27" font-weight="600" letter-spacing="-0.3" fill="${rb.subtitleColor}">${escapeXml(subtitleText)}</text>`
      : '');

  const repoText = rb.repository;
  const family = rendering.typography.fontFamily;
  const pillW = Math.max(220, Math.round(measureTextPx(repoText, 15, { weight: 700, letterSpacing: 0.4, family }) + 64));
  const pill =
    `<rect x="80" y="90" width="${pillW}" height="36" rx="18" fill="#FFFFFF" fill-opacity="0.06" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="1.2"/>` +
    `<circle cx="102" cy="108" r="5" fill="${c0}"/>` +
    `<text x="118" y="113" font-family="${fontAttr}" font-size="15" font-weight="700" letter-spacing="0.4" fill="#E2E8F0">${escapeXml(repoText)}</text>`;

  const headlineLine = rb.headline;
  const taglineLine = rb.tagline;
  const introCopy =
    `<rect x="80" y="330" width="272" height="5" rx="2.5" fill="url(#${uid}-bar)"/>` +
    (headlineLine
      ? `<text x="80" y="378" font-family="${fontAttr}" font-size="21" font-weight="600" fill="${rb.subtitleColor}">${escapeXml(headlineLine)}</text>`
      : '') +
    (taglineLine
      ? `<text x="80" y="410" font-family="${fontAttr}" font-size="17" font-weight="400" fill="${rb.taglineColor}">${escapeXml(taglineLine)}</text>`
      : '');

  const chipPalette = [c0, c1, c2, heroTheme.core];
  const chips = rb.chips.map((label, idx) => ({
    label,
    dot: chipPalette[idx % chipPalette.length],
  }));
  let chipSvg = '';
  let chipX = 80;
  for (const chip of chips) {
    const w = Math.max(106, Math.round(measureTextPx(chip.label, 14, { weight: 600, family }) + 43));
    chipSvg +=
      `<rect x="${chipX}" y="468" width="${w}" height="40" rx="11" fill="#131C32" fill-opacity="0.92" stroke="#FFFFFF" stroke-opacity="0.14" stroke-width="1.2"/>` +
      `<circle cx="${chipX + 16}" cy="488" r="4.5" fill="${chip.dot}"/>` +
      `<text x="${chipX + 27}" y="493" font-family="${fontAttr}" font-size="14" font-weight="600" fill="#E2E8F0">${escapeXml(chip.label)}</text>`;
    chipX += w + 10;
  }

  const cx0 = 696;
  const cy0 = 84;
  const cw = 500;
  const ch = 472;
  const defBadgeText = `${defCode} ${rb.defaultBadgeSuffix}`.trim();
  const defBadgeSvg =
    rb.showDefaultBadge
      ? `<rect x="${cx0 + 382}" y="${cy0 + 15}" width="94" height="26" rx="13" fill="${c0}" fill-opacity="0.14" stroke="${c0}" stroke-opacity="0.45" stroke-width="1"/>` +
        `<text x="${cx0 + 429}" y="${cy0 + 32}" text-anchor="middle" font-family="${fontAttr}" font-size="11.5" font-weight="700" fill="${c0}">${escapeXml(defBadgeText)}</text>`
      : '';
  let cardSvg =
    `<rect x="${cx0}" y="${cy0}" width="${cw}" height="${ch}" rx="26" fill="url(#${uid}-card-bg)" stroke="url(#${uid}-card-rim)" stroke-opacity="0.42" stroke-width="1.6"/>` +
    `<circle cx="${cx0 + 28}" cy="${cy0 + 28}" r="5" fill="${c0}"/>` +
    `<circle cx="${cx0 + 46}" cy="${cy0 + 28}" r="5" fill="${c1}"/>` +
    `<circle cx="${cx0 + 64}" cy="${cy0 + 28}" r="5" fill="${c2}"/>` +
    `<text x="${cx0 + 84}" y="${cy0 + 33}" font-family="${fontAttr}" font-size="13.5" font-weight="600" letter-spacing="0.4" fill="${rb.taglineColor}">${escapeXml(rb.matrixHeader)}</text>` +
    defBadgeSvg +
    `<line x1="${cx0 + 22}" y1="${cy0 + 54}" x2="${cx0 + cw - 22}" y2="${cy0 + 54}" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="1"/>`;

  const cellW = 140;
  const cellH = 102;
  const gap = 16;
  const gridLeft = cx0 + 24;
  const gridTop = cy0 + 72;

  themes.slice(0, 9).forEach((t, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const x = gridLeft + col * (cellW + gap);
    const y = gridTop + row * (cellH + gap);
    const isDef = t.slug === defaultSlug;

    const mLayers = buildMarkLayers(t, `${uid}-c-${t.id}`, markCfg.scale * markCfg.smallScaleMultiplier, markCfg);
    defs += mLayers.defs;

    const mSize = 48;
    const ms = mSize / 1024;
    const mx = x + cellW * 0.5 - CX * ms;
    const my = y + 36 - CY * ms;
    const shortName = t.name.split(' ')[0];

    cardSvg +=
      `<rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" rx="14" fill="${isDef ? '#17273D' : '#121A2E'}" stroke="${isDef ? c0 : '#FFFFFF'}" stroke-opacity="${isDef ? '0.68' : '0.1'}" stroke-width="${isDef ? '1.6' : '1'}"/>` +
      `<g transform="translate(${f(mx)} ${f(my)}) scale(${f(ms)})">${mLayers.group}</g>` +
      `<rect x="${x + 18}" y="${y + 67}" width="32" height="4.5" rx="2.25" fill="${t.arms[0][0]}"/>` +
      `<rect x="${x + 54}" y="${y + 67}" width="32" height="4.5" rx="2.25" fill="${t.arms[1][0]}"/>` +
      `<rect x="${x + 90}" y="${y + 67}" width="32" height="4.5" rx="2.25" fill="${t.arms[2][0]}"/>` +
      `<text x="${x + cellW * 0.5}" y="${y + 90}" text-anchor="middle" font-family="${fontAttr}" font-size="11.5" font-weight="${isDef ? '700' : '600'}" fill="${isDef ? c0 : '#CBD5E1'}">${escapeXml(`0${t.index} · ${shortName}`)}</text>`;
  });

  if (rb.formatsLabel) {
    cardSvg += `<text x="${cx0 + cw * 0.5}" y="${cy0 + 444}" text-anchor="middle" font-family="${fontAttr}" font-size="13" font-weight="600" letter-spacing="1.1" fill="${rb.taglineColor}">${escapeXml(rb.formatsLabel)}</text>`;
  }

  const body =
    `<rect width="${W}" height="${H}" fill="url(#${uid}-bg)"/>` +
    gridLines +
    `<rect width="${W}" height="${H}" fill="url(#${uid}-glow-l)"/>` +
    `<rect width="${W}" height="${H}" fill="url(#${uid}-glow-r)"/>` +
    pill +
    lockup +
    introCopy +
    chipSvg +
    cardSvg;

  return wrapSvg(W, H, `0 0 ${W} ${H}`, body, defs);
}
