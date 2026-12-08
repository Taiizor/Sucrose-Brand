/**
 * Validates tokens.json against tokens.schema.json and checks every generated
 * output: SVG geometry, PNG pixel sizes, ICO/ICNS frames, the Store, Discord,
 * tray menu, and social sets, portal and README links, and LF line endings.
 * Expected files and sizes are derived from tokens.json the same way
 * generate.mjs derives them.
 */

import { closeSync, existsSync, openSync, readdirSync, readFileSync, readSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import Ajv from 'ajv';
import { ICNS_SLOTS, MACOS_ICONSET } from './containers.mjs';
import { DISCORD_CRITTER_SPECS, DISCORD_MONSTER_SPECS, DISCORD_ROBOT_SPECS } from './discord-factory.mjs';
import { RESVG_FONT_OPTIONS } from './fonts.mjs';
import { loadTokensConfig } from './palettes.mjs';
import { getResvg } from './render-helper.mjs';
import { SOCIAL_ICON_SPECS } from './social-factory.mjs';
import { TRAY_MENU_ICON_SPECS } from './tray-menu-factory.mjs';

const ROOT = join(import.meta.dir, '..');
const TEXT_EXTS = new Set(['.mjs', '.json', '.html', '.md', '.yml', '.svg', '.txt']);
const SKIP_DIRS = new Set(['node_modules', '.git', '_site', 'dist']);
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
/** Mirrors the monochrome PNG sizes hard-coded in generate.mjs (`generateShared`). */
const MONO_PNG_SIZES = [64, 256, 512, 1024];

const errors = [];
const stats = { svg: 0, png: 0, ico: 0, icns: 0 };

/** Collects tracked repository files recursively while skipping dependencies and VCS directories. */
function walkFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

/** Validates tokens.json against the full Draft-07 schema (types, patterns, enums, required keys). */
function validateTokens(tokens, schema) {
  const validate = new Ajv({ allErrors: true, strict: true }).compile(schema);
  if (validate(tokens)) return;
  for (const err of validate.errors) {
    const extra = err.params?.additionalProperty ? ` ("${err.params.additionalProperty}")` : '';
    errors.push(`tokens.json${err.instancePath || ''} ${err.message}${extra}`);
  }
}

/** Checks that a file exists on disk and is non-empty. */
function assertFileExists(relPath) {
  const full = join(ROOT, relPath);
  if (!existsSync(full) || statSync(full).size === 0) {
    errors.push(`Missing or empty file: ${relPath}`);
    return false;
  }
  return true;
}

/** Reads the first `bytes` bytes of a file without loading the rest. */
function readHead(relPath, bytes) {
  const fd = openSync(join(ROOT, relPath), 'r');
  try {
    const buf = Buffer.alloc(bytes);
    return buf.subarray(0, readSync(fd, buf, 0, bytes, 0));
  } finally {
    closeSync(fd);
  }
}

/** Returns a PNG's pixel size from its IHDR chunk, or null when the bytes are not a PNG. */
function pngSize(buf) {
  if (buf.length < 24 || !buf.subarray(0, 8).equals(PNG_MAGIC) || buf.toString('latin1', 12, 16) !== 'IHDR') {
    return null;
  }
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

/** Returns the `viewBox` size of an SVG file, or null when it has none. */
function svgViewBox(relPath) {
  const full = join(ROOT, relPath);
  if (!existsSync(full)) return null;
  const vb = readFileSync(full, 'utf8').match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
  return vb ? { width: Number(vb[1]), height: Number(vb[2]) } : null;
}

/**
 * Checks that a PNG exists with the expected pixel size. `null` accepts any value;
 * a fractional height (derived from an SVG aspect ratio) accepts either rounding.
 */
function verifyPng(relPath, width, height) {
  if (!assertFileExists(relPath)) return;
  stats.png++;
  const size = pngSize(readHead(relPath, 24));
  if (!size) {
    errors.push(`Not a PNG file: ${relPath}`);
    return;
  }
  const badW = width !== null && size.width !== width;
  const badH = height !== null && Math.abs(size.height - height) >= 1;
  if (badW || badH) {
    const want = `${width ?? '*'}x${height === null ? '*' : Math.round(height * 100) / 100}`;
    errors.push(`Wrong PNG size for ${relPath}: ${size.width}x${size.height}, expected ${want}`);
  }
}

/** Checks a PNG whose height follows the aspect ratio of the SVG it was rendered from. */
function verifyPngFromSvg(pngRel, svgRel, width) {
  const vb = svgViewBox(svgRel);
  verifyPng(pngRel, width, vb ? (vb.height * width) / vb.width : null);
}

/** Parses an ICO directory into frames with their pixel size and payload kind (`png` or `dib`). */
function icoFrames(buf) {
  if (buf.length < 6 || buf.readUInt16LE(0) !== 0 || buf.readUInt16LE(2) !== 1) return null;
  const frames = [];
  for (let i = 0, n = buf.readUInt16LE(4); i < n; i++) {
    const entry = 6 + i * 16;
    if (entry + 16 > buf.length) return null;
    const bytes = buf.readUInt32LE(entry + 8);
    const offset = buf.readUInt32LE(entry + 12);
    if (bytes < 12 || offset + bytes > buf.length) return null;
    const payload = buf.subarray(offset, offset + bytes);
    const png = pngSize(payload);
    frames.push({
      kind: png ? 'png' : 'dib',
      dirSize: buf.readUInt8(entry) || 256,
      width: png ? png.width : payload.readInt32LE(4),
      height: png ? png.height : payload.readInt32LE(8) / 2,
    });
  }
  return frames;
}

/** Checks that an ICO holds exactly `sizes` as square frames of the given payload kind. */
function verifyIco(relPath, sizes, kind) {
  if (!assertFileExists(relPath)) return;
  stats.ico++;
  const frames = icoFrames(readFileSync(join(ROOT, relPath)));
  if (!frames) {
    errors.push(`Malformed ICO: ${relPath}`);
    return;
  }
  const got = frames.map((fr) => fr.width).join(',');
  if (got !== sizes.join(',')) errors.push(`ICO frames in ${relPath} are [${got}], expected [${sizes.join(',')}]`);
  for (const fr of frames) {
    if (fr.kind !== kind || fr.width !== fr.height || fr.dirSize !== Math.min(fr.width, 256)) {
      errors.push(`Bad ${fr.kind} frame ${fr.width}x${fr.height} (directory ${fr.dirSize}) in ${relPath}; expected square ${kind}`);
    }
  }
}

/** Parses an ICNS container into `{ type, width, height }` chunks (PNG payloads). */
function icnsChunks(buf) {
  if (buf.length < 8 || buf.toString('latin1', 0, 4) !== 'icns' || buf.readUInt32BE(4) !== buf.length) return null;
  const chunks = [];
  for (let off = 8; off < buf.length; ) {
    if (off + 8 > buf.length) return null;
    const len = buf.readUInt32BE(off + 4);
    if (len < 8 || off + len > buf.length) return null;
    const png = pngSize(buf.subarray(off + 8, off + len));
    chunks.push({ type: buf.toString('latin1', off, off + 4), width: png?.width ?? 0, height: png?.height ?? 0 });
    off += len;
  }
  return chunks;
}

/** Checks that an ICNS holds the `ICNS_SLOTS` chunk types in order, each with a PNG of the slot size. */
function verifyIcns(relPath) {
  if (!assertFileExists(relPath)) return;
  stats.icns++;
  const chunks = icnsChunks(readFileSync(join(ROOT, relPath)));
  if (!chunks) {
    errors.push(`Malformed ICNS: ${relPath}`);
    return;
  }
  const got = chunks.map((c) => `${c.type}:${c.width}x${c.height}`).join(',');
  const want = ICNS_SLOTS.map((s) => `${s.type}:${s.size}x${s.size}`).join(',');
  if (got !== want) errors.push(`ICNS chunks in ${relPath} are [${got}], expected [${want}]`);
}

/** Parses an SVG with `@resvg/resvg-js` and verifies outlined text, non-empty geometry, and viewBox bounds. */
function verifySvg(relPath, Resvg, customCheck = null) {
  const full = join(ROOT, relPath);
  if (!assertFileExists(relPath)) return;
  stats.svg++;
  const svg = readFileSync(full, 'utf8');
  const vb = svg.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
  if (!vb) {
    errors.push(`Missing viewBox in SVG: ${relPath}`);
    return;
  }
  if (svg.includes('<text')) {
    errors.push(`Live <text> left in SVG (generate outlines it): ${relPath}`);
  }
  const width = Number(vb[1]);
  const height = Number(vb[2]);
  try {
    const instance = new Resvg(svg, {
      fitTo: { mode: 'width', value: Math.max(1, Math.round(width)) },
      font: RESVG_FONT_OPTIONS,
    });
    const bbox = instance.getBBox();
    if (!bbox || bbox.width <= 0 || bbox.height <= 0) {
      errors.push(`Empty rendered bounding box in SVG: ${relPath}`);
      return;
    }
    if (customCheck) customCheck(svg, { width, height, bbox });
  } catch (err) {
    errors.push(`Resvg failed on ${relPath}: ${err.message}`);
  }
}

/** Verifies local relative links in Markdown/HTML exist on disk. */
function verifyLocalLinks(relPath, linkPattern) {
  const content = readFileSync(join(ROOT, relPath), 'utf8');
  for (const match of content.matchAll(linkPattern)) {
    const rawTarget = match[1] || match[2];
    if (!rawTarget || rawTarget.startsWith('http') || rawTarget.startsWith('#') || rawTarget.startsWith('data:') || rawTarget.startsWith('mailto:')) {
      continue;
    }
    const clean = rawTarget.replace(/^\.\//, '').split('#')[0].split('?')[0];
    if (!clean) continue;
    if (!existsSync(join(ROOT, clean))) {
      errors.push(`Broken local reference in ${relPath}: ${rawTarget}`);
    }
  }
}

/** Checks one shared icon set: an SVG and a square PNG per spec id, plus an optional contact sheet. */
function verifyIconSet(Resvg, dir, ids, pngSize, sheetWidth) {
  for (const id of ids) {
    verifySvg(join(dir, 'svg', `${id}.svg`), Resvg);
    verifyPng(join(dir, 'png', `${id}.png`), pngSize, pngSize);
  }
  if (sheetWidth) verifyPng(join(dir, 'contact-sheet.png'), sheetWidth, null);
}

/** Shared assets: monochrome marks, tray icons, tray menu, social coins, Discord sets, repo banner. */
function verifyShared(Resvg, config) {
  const r = config.rendering;
  for (const mono of ['mark-mono.svg', 'mark-mono-dark.svg', 'mark-mono-light.svg', 'mark-mono-paused.svg']) {
    verifySvg(join('shared', 'svg', mono), Resvg);
  }
  for (const sz of MONO_PNG_SIZES) {
    verifyPng(join('shared', 'png', `mark-mono-dark-${sz}.png`), sz, sz);
    verifyPng(join('shared', 'png', `mark-mono-light-${sz}.png`), sz, sz);
  }

  const traySizes = r.outputs.windowsTrayIcoSizes;
  verifyPng(join('shared', 'tray', 'TrayIconTemplate.png'), 32, 32);
  verifyPng(join('shared', 'tray', 'TrayIconTemplate@2x.png'), 64, 64);
  for (const sz of traySizes) {
    for (const stem of ['tray-paused', 'tray-mono-light', 'tray-mono-dark']) {
      verifyPng(join('shared', 'tray', `${stem}-${sz}.png`), sz, sz);
    }
  }
  verifyIco(join('shared', 'tray', 'TrayIconGray.ico'), traySizes, 'png');

  const tm = r.trayMenu;
  if (tm && tm.enabled !== false) {
    const allowed = new Set(tm.items || TRAY_MENU_ICON_SPECS.map((s) => s.id));
    const ids = TRAY_MENU_ICON_SPECS.filter((s) => allowed.has(s.id)).map((s) => s.id);
    const menuDir = join('shared', 'tray', 'menu');
    verifyIconSet(Resvg, menuDir, ids, tm.pngSize || 64, tm.includeContactSheet !== false && ids.length ? 1440 : 0);
    for (const id of ids) verifyIco(join(menuDir, 'ico', `${id}.ico`), tm.icoSizes || [16, 24, 32, 48, 64], 'dib');
  }

  const sc = r.social;
  if (sc && sc.enabled !== false) {
    const allowed = new Set(sc.items || SOCIAL_ICON_SPECS.map((s) => s.id));
    const ids = SOCIAL_ICON_SPECS.filter((s) => allowed.has(s.id)).map((s) => s.id);
    verifyIconSet(Resvg, join('shared', 'social-media'), ids, sc.pngSize || 64, sc.includeContactSheet !== false && ids.length ? 1440 : 0);
  }

  const dc = r.discord;
  if (dc && dc.enabled !== false) {
    const groups = [
      ['animals', DISCORD_CRITTER_SPECS, dc.animals],
      ['robots', DISCORD_ROBOT_SPECS, dc.robots],
      ['monsters', DISCORD_MONSTER_SPECS, dc.monsters],
    ];
    for (const [subDir, catalog, groupCfg] of groups) {
      if (groupCfg?.enabled === false) continue;
      const allowed = new Set(groupCfg?.collections || catalog.map((s) => s.species));
      const ids = catalog.filter((s) => allowed.has(s.species)).map((s) => s.id);
      const sheet = dc.includeContactSheet !== false && ids.length ? 1424 : 0;
      verifyIconSet(Resvg, join('shared', 'discord', subDir), ids, dc.size || 512, sheet);
    }
  }

  const rb = r.repoBanner;
  if (!rb || rb.enabled !== false) {
    const bannerSvg = join('shared', 'banners', 'github-social-preview.svg');
    verifySvg(bannerSvg, Resvg);
    const [rbw] = rb?.size || r.banner?.socialSize || [1280, 640];
    verifyPngFromSvg(join('shared', 'banners', 'github-social-preview.png'), bannerSvg, rbw);
  }
}

/** Microsoft Store Partner Center assets for one theme, when tokens.json enables them for it. */
function verifyStore(Resvg, theme, msCfg) {
  if (!msCfg || msCfg.enabled === false) return;
  if (msCfg.themes && msCfg.themes !== 'all' && !(Array.isArray(msCfg.themes) && msCfg.themes.includes(theme.slug))) return;
  const base = join('brands', theme.slug, 'microsoft-store');
  const variants = msCfg.variants || ['clean', 'branded'];
  const prefix = msCfg.filePrefix ?? 'Logo-';
  if (variants.includes('clean')) {
    for (const sz of msCfg.squareSizes || []) verifyPng(join(base, 'clean', `${prefix}${sz}x${sz}.png`), sz, sz);
  }
  if (variants.includes('branded')) {
    verifySvg(join(base, 'svg', 'store-tile-square.svg'), Resvg);
    for (const sz of msCfg.tileSizes || []) verifyPng(join(base, 'branded', `${prefix}${sz}x${sz}.png`), sz, sz);
  }
  for (const variant of variants) {
    for (const sc of msCfg.scenes || []) {
      const [w, h] = sc.size;
      verifySvg(join(base, 'svg', `${variant}-${w}x${h}.svg`), Resvg);
      verifyPng(join(base, variant, `${prefix}${w}x${h}.png`), w, h);
    }
  }
}

/** Per-theme SVG, PNG, platform icon, badge, and Store outputs. */
function verifyTheme(Resvg, theme, config) {
  const r = config.rendering;
  const out = r.outputs;
  const bn = r.banner;
  const iconBase = config.meta.iconBaseName || 'sucrose';
  const base = join('brands', theme.slug);
  const typo = r.typography;
  const expectedHorizontal = typo.horizontalSubtitle ? `${typo.wordmarkText} ${typo.horizontalSubtitle}` : typo.wordmarkText;

  assertFileExists(join(base, 'theme.json'));
  verifyPng(join(base, 'preview-sheet.png'), null, null);

  for (const simpleSvg of ['mark.svg', 'app-icon.svg', 'favicon.svg']) {
    verifySvg(join(base, 'svg', simpleSvg), Resvg);
  }
  for (const sz of out.markPngSizes) verifyPng(join(base, 'png', 'mark', `mark-${sz}.png`), sz, sz);
  for (const sz of out.appIconPngSizes) verifyPng(join(base, 'png', 'app-icon', `app-icon-${sz}.png`), sz, sz);

  for (const mode of ['light', 'dark']) {
    const stackedRel = join(base, 'svg', `wordmark-stacked-${mode}.svg`);
    verifySvg(stackedRel, Resvg);
    verifyPngFromSvg(join(base, 'png', 'wordmarks', `wordmark-stacked-${mode}.png`), stackedRel, out.wordmarkStackedPngWidth);

    const wmRel = join(base, 'svg', `wordmark-horizontal-${mode}.svg`);
    verifySvg(wmRel, Resvg, (svg, { width, height, bbox }) => {
      const labels = [...svg.matchAll(/aria-label="([^"]*)"/g)].map((m) => m[1]);
      if (labels.length !== 1 || labels[0] !== expectedHorizontal) {
        errors.push(`Unexpected wordmark text in ${wmRel}: got "${labels[0]}" (count=${labels.length})`);
      }
      if (bbox.x < 10 || bbox.y < 10 || bbox.y + bbox.height > height - 10) {
        errors.push(`Vertical or left clipped geometry in ${wmRel}`);
      }
      if (bbox.x + bbox.width > width - 10) {
        errors.push(`Clipped right-edge geometry in ${wmRel}`);
      }
    });
    verifyPngFromSvg(join(base, 'png', 'wordmarks', `wordmark-horizontal-${mode}.png`), wmRel, out.wordmarkHorizontalPngWidth);
  }

  for (const bFile of ['banner-social.svg', 'banner-hero.svg', 'banner-reddit-desktop.svg', 'banner-reddit-mobile.svg']) {
    const bRel = join(base, 'svg', bFile);
    verifySvg(bRel, Resvg, (svg, { height }) => {
      if (bn.showSubtitle === false && bn.subtitle && svg.includes(bn.subtitle)) {
        errors.push(`Unexpected subtitle "${bn.subtitle}" in ${bRel}`);
      }
      if (bFile.includes('reddit')) {
        for (const c of svg.matchAll(/<circle\b[^>]*cy="([0-9.]+)"[^>]*r="([0-9.]+)"/g)) {
          const cy = Number(c[1]);
          const radius = Number(c[2]);
          if (cy - radius < 0 || cy + radius > height) {
            errors.push(`Orbital circle overflows ${height}px height in ${bRel} (cy=${cy}, r=${radius})`);
          }
        }
      }
    });
  }
  const bannerSizes = [
    bn.socialSize || [1280, 640],
    bn.heroSize || [1920, 1080],
  ].map(([w, h]) => [`banner-${w}x${h}.png`, w, h]);
  for (const [w, h] of bn.redditDesktopSizes || [[1072, 128], [2144, 256]]) bannerSizes.push([`banner-reddit-desktop-${w}x${h}.png`, w, h]);
  for (const [w, h] of bn.redditMobileSizes || [[1080, 128], [2160, 256]]) bannerSizes.push([`banner-reddit-mobile-${w}x${h}.png`, w, h]);
  for (const [file, w, h] of bannerSizes) verifyPng(join(base, 'png', 'banners', file), w, h);

  const win = join(base, 'platforms', 'windows');
  verifyIco(join(win, `${iconBase}.ico`), out.windowsIcoSizes, 'png');
  verifyIco(join(win, `${iconBase}-tile.ico`), out.windowsIcoSizes, 'png');
  verifyIco(join(win, 'TrayIcon.ico'), out.windowsTrayIcoSizes, 'png');
  verifyIcns(join(base, 'platforms', 'macos', `${iconBase}.icns`));
  for (const entry of MACOS_ICONSET) {
    verifyPng(join(base, 'platforms', 'macos', 'AppIcon.iconset', entry.file), entry.size, entry.size);
  }
  const hicolor = join(base, 'platforms', 'linux', 'hicolor');
  assertFileExists(join(hicolor, 'scalable', 'apps', `${iconBase}.svg`));
  for (const sz of out.linuxHicolorSizes) verifyPng(join(hicolor, `${sz}x${sz}`, 'apps', `${iconBase}.png`), sz, sz);

  const badges = r.badges || {};
  const [bw, bh] = badges.size || [500, 148];
  const badgePngW = badges.pngWidth || bw;
  for (const [localeCode, localeData] of Object.entries(badges.locales || {})) {
    for (const pid of Object.keys(badges.providers || {})) {
      if (!localeData?.[pid]) continue;
      for (const mode of badges.modes || ['dark', 'light']) {
        const stem = `${pid}-${localeCode}-${mode}`;
        verifySvg(join(base, 'badges', 'svg', `${stem}.svg`), Resvg);
        verifyPng(join(base, 'badges', 'png', `${stem}.png`), badgePngW, (bh * badgePngW) / bw);
      }
    }
  }

  verifyStore(Resvg, theme, r.microsoftStore);
}

/** Prints collected errors and exits with code 1 when there are any. */
function exitOnErrors() {
  if (errors.length === 0) return;
  console.error(`Verification FAILED with ${errors.length} issue(s):`);
  for (const err of errors.slice(0, 30)) console.error(`  - ${err}`);
  if (errors.length > 30) console.error(`  ... and ${errors.length - 30} more`);
  process.exit(1);
}

async function main() {
  const Resvg = await getResvg();
  const rawTokens = JSON.parse(readFileSync(join(ROOT, 'tokens.json'), 'utf8'));
  const schema = JSON.parse(readFileSync(join(ROOT, 'tokens.schema.json'), 'utf8'));
  validateTokens(rawTokens, schema);
  // Asset checks below derive their expectations from tokens.json, so stop on schema errors first.
  exitOnErrors();
  const config = loadTokensConfig(ROOT);

  for (const rootFile of ['index.html', 'README.md', 'robots.txt']) assertFileExists(rootFile);
  verifySvg('overview-9-themes.svg', Resvg);
  verifyPngFromSvg('overview-9-themes.png', 'overview-9-themes.svg', (config.rendering.overview.columns || 3) * 480);

  const defaultSlug = config.themes.some((t) => t.slug === config.meta.defaultTheme) ? config.meta.defaultTheme : config.themes[0].slug;
  const defaultIco = join('brands', defaultSlug, 'platforms', 'windows', `${config.meta.iconBaseName || 'sucrose'}.ico`);
  if (assertFileExists('favicon.ico') && existsSync(join(ROOT, defaultIco))) {
    if (!readFileSync(join(ROOT, 'favicon.ico')).equals(readFileSync(join(ROOT, defaultIco)))) {
      errors.push(`favicon.ico differs from ${defaultIco}`);
    }
  }

  verifyShared(Resvg, config);
  for (const theme of config.themes) verifyTheme(Resvg, theme, config);

  verifyLocalLinks('index.html', /\b(?:href|src)="([^"]+)"/g);
  verifyLocalLinks('README.md', /(?:\b(?:href|src)="([^"]+)"|\]\(([^)]+)\))/g);

  const readmeLines = readFileSync(join(ROOT, 'README.md'), 'utf8').split('\n');
  let inFence = false;
  for (let i = 0; i < readmeLines.length; i++) {
    const line = readmeLines[i];
    if (line.startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (inFence && line.length > 82) {
      errors.push(`README.md code block line ${i + 1} exceeds 82 chars (${line.length})`);
    }
  }

  let lfChecked = 0;
  for (const absPath of walkFiles(ROOT)) {
    const dot = absPath.lastIndexOf('.');
    const ext = dot >= 0 ? absPath.slice(dot) : '';
    if (!TEXT_EXTS.has(ext)) continue;
    lfChecked++;
    if (readFileSync(absPath, 'utf8').includes('\r\n')) {
      errors.push(`CRLF line endings detected in ${relative(ROOT, absPath).replace(/\\/g, '/')}`);
    }
  }

  exitOnErrors();
  console.log(
    `Verification OK: ${config.themes.length} themes, ${stats.svg} SVGs, ${stats.png} PNGs, ` +
      `${stats.ico} ICOs, ${stats.icns} ICNS, ${lfChecked} text files (LF).`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
