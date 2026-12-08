/**
 * Master brand generation pipeline for the Sucrose Wallpaper Engine brand kit.
 * Outputs 9 complete color themes (`brands/01-*`..`brands/09-*`), shared monochrome/tray assets,
 * machine-readable tokens (`tokens.json`), 3x3 overview PNG, interactive HTML Brand Kit, and README.
 */

import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadTokensConfig } from './palettes.mjs';
import {
  buildBrandSvgs,
  buildMicrosoftStoreSceneSvg,
  buildMicrosoftStoreTileSvg,
  buildMonoSvg,
  buildOverviewSvg,
  buildRepoSocialBannerSvg,
  buildStoreBadgeSvg,
} from './svg-factory.mjs';
import {
  DISCORD_CRITTER_SPECS,
  DISCORD_ROBOT_SPECS,
  DISCORD_MONSTER_SPECS,
  buildDiscordCritterSvg,
  buildDiscordContactSheetSvg,
} from './discord-factory.mjs';
import {
  TRAY_MENU_ICON_SPECS,
  buildTrayMenuIconSvg,
  buildTrayMenuContactSheetSvg,
} from './tray-menu-factory.mjs';
import {
  SOCIAL_ICON_SPECS,
  buildSocialIconSvg,
  buildSocialContactSheetSvg,
} from './social-factory.mjs';
import { encodeIco, encodeDibIco, encodeIcns, ICNS_SLOTS } from './containers.mjs';
import { outlineSvgText, renderPng, renderRgba, renderSheet } from './render-helper.mjs';
import { buildBrandPortalHtml } from './portal-builder.mjs';

const ROOT = join(import.meta.dir, '..');
const SHARED_DIR = join(ROOT, 'shared');
const BRANDS_DIR = join(ROOT, 'brands');

const MACOS_ICONSET = [
  { file: 'icon_16x16.png', size: 16 },
  { file: 'icon_16x16@2x.png', size: 32 },
  { file: 'icon_32x32.png', size: 32 },
  { file: 'icon_32x32@2x.png', size: 64 },
  { file: 'icon_128x128.png', size: 128 },
  { file: 'icon_128x128@2x.png', size: 256 },
  { file: 'icon_256x256.png', size: 256 },
  { file: 'icon_256x256@2x.png', size: 512 },
  { file: 'icon_512x512.png', size: 512 },
  { file: 'icon_512x512@2x.png', size: 1024 },
];

function ensureDirs(paths) {
  for (const p of paths) mkdirSync(p, { recursive: true });
}

/** Writes LF text; SVG deliverables get their `<text>` outlined so they render the same without the bundled fonts. */
function writeUtf8(filePath, content) {
  const text = filePath.endsWith('.svg') ? outlineSvgText(content) : content;
  writeFileSync(filePath, text.replace(/\r\n/g, '\n'), 'utf8');
}

async function generateShared(rendering) {
  const dirs = [
    join(SHARED_DIR, 'svg'),
    join(SHARED_DIR, 'png'),
    join(SHARED_DIR, 'tray'),
  ];
  ensureDirs(dirs);

  const m = rendering.mark;
  const traySizes = rendering.outputs.windowsTrayIcoSizes;
  const monoCurrent = buildMonoSvg('sucrose-mono', 'currentColor', 1, m);
  const monoDark = buildMonoSvg('sucrose-mono-dark', m.monoDarkColor, 1, m);
  const monoLight = buildMonoSvg('sucrose-mono-light', m.monoLightColor, 1, m);
  const monoPaused = buildMonoSvg('sucrose-mono-paused', m.monoPausedColor, m.monoPausedOpacity, m);
  const monoTemplate = buildMonoSvg('sucrose-mono-tpl', '#000000', 1, m);

  writeUtf8(join(SHARED_DIR, 'svg', 'mark-mono.svg'), monoCurrent);
  writeUtf8(join(SHARED_DIR, 'svg', 'mark-mono-dark.svg'), monoDark);
  writeUtf8(join(SHARED_DIR, 'svg', 'mark-mono-light.svg'), monoLight);
  writeUtf8(join(SHARED_DIR, 'svg', 'mark-mono-paused.svg'), monoPaused);

  for (const sz of [64, 256, 512, 1024]) {
    writeFileSync(join(SHARED_DIR, 'png', `mark-mono-dark-${sz}.png`), await renderPng(monoDark, sz));
    writeFileSync(join(SHARED_DIR, 'png', `mark-mono-light-${sz}.png`), await renderPng(monoLight, sz));
  }

  // Tray icon binaries across macOS menu bar & Windows taskbar paused state
  writeFileSync(join(SHARED_DIR, 'tray', 'TrayIconTemplate.png'), await renderPng(monoTemplate, 32));
  writeFileSync(join(SHARED_DIR, 'tray', 'TrayIconTemplate@2x.png'), await renderPng(monoTemplate, 64));

  const pausedFrames = [];
  for (const sz of traySizes) {
    const buf = await renderPng(monoPaused, sz);
    pausedFrames.push({ size: sz, buffer: buf });
    writeFileSync(join(SHARED_DIR, 'tray', `tray-paused-${sz}.png`), buf);
  }
  writeFileSync(join(SHARED_DIR, 'tray', 'TrayIconGray.ico'), encodeIco(pausedFrames));

  for (const sz of traySizes) {
    writeFileSync(join(SHARED_DIR, 'tray', `tray-mono-light-${sz}.png`), await renderPng(monoLight, sz));
    writeFileSync(join(SHARED_DIR, 'tray', `tray-mono-dark-${sz}.png`), await renderPng(monoDark, sz));
  }

  await generateTrayMenuAssets(rendering);
  await generateSocialAssets(rendering);
  await generateDiscordCritters(rendering);

  return {
    monoCurrent,
    monoDark,
    monoLight,
    monoPaused,
    monoDarkPreview: await renderPng(monoDark, 140),
    monoLightPreview: await renderPng(monoLight, 140),
    monoPausedPreview: await renderPng(monoPaused, 140),
  };
}

async function renderDiscordCategory(discordRoot, subDir, catalog, groupCfg, size, includeSheet, sheetTitle) {
  if (groupCfg?.enabled === false) return 0;
  const allowed = new Set(groupCfg?.collections || catalog.map((s) => s.species));
  const specs = catalog.filter((s) => allowed.has(s.species));
  if (specs.length === 0) return 0;

  const groupRoot = join(discordRoot, subDir);
  const svgDir = join(groupRoot, 'svg');
  const pngDir = join(groupRoot, 'png');
  ensureDirs([svgDir, pngDir]);

  const sheetItems = [];
  for (const spec of specs) {
    const svg = buildDiscordCritterSvg(spec);
    writeUtf8(join(svgDir, `${spec.id}.svg`), svg);
    const pngBuf = await renderPng(svg, size);
    writeFileSync(join(pngDir, `${spec.id}.png`), pngBuf);
    if (includeSheet) {
      sheetItems.push({ ...spec, dataUri: `data:image/png;base64,${pngBuf.toString('base64')}` });
    }
  }

  if (includeSheet && sheetItems.length > 0) {
    const sheetSvg = buildDiscordContactSheetSvg(sheetItems, {
      title: `${sheetTitle} (${specs.length})`,
    });
    writeFileSync(join(groupRoot, 'contact-sheet.png'), await renderPng(sheetSvg, 1424));
  }

  return specs.length;
}

async function generateDiscordCritters(rendering) {
  const dc = rendering.discord;
  const discordDir = join(SHARED_DIR, 'discord');
  rmSync(discordDir, { recursive: true, force: true });
  if (!dc || dc.enabled === false) return { animals: 0, robots: 0 };

  const size = dc.size || 512;
  const includeSheet = dc.includeContactSheet !== false;
  const animals = await renderDiscordCategory(
    discordDir,
    'animals',
    DISCORD_CRITTER_SPECS,
    dc.animals,
    size,
    includeSheet,
    'SUCROSE WALLPAPER ENGINE — DISCORD ANIMALS'
  );
  const robots = await renderDiscordCategory(
    discordDir,
    'robots',
    DISCORD_ROBOT_SPECS,
    dc.robots,
    size,
    includeSheet,
    'SUCROSE WALLPAPER ENGINE — DISCORD ROBOTS'
  );
  const monsters = await renderDiscordCategory(
    discordDir,
    'monsters',
    DISCORD_MONSTER_SPECS,
    dc.monsters,
    size,
    includeSheet,
    'SUCROSE WALLPAPER ENGINE — DISCORD MONSTERS'
  );

  return { animals, robots, monsters };
}

async function generateTrayMenuAssets(rendering) {
  const tm = rendering.trayMenu;
  const menuDir = join(SHARED_DIR, 'tray', 'menu');
  rmSync(menuDir, { recursive: true, force: true });
  if (!tm || tm.enabled === false) return 0;

  const allowed = new Set(tm.items || TRAY_MENU_ICON_SPECS.map((s) => s.id));
  const specs = TRAY_MENU_ICON_SPECS.filter((s) => allowed.has(s.id));
  if (specs.length === 0) return 0;

  const svgDir = join(menuDir, 'svg');
  const pngDir = join(menuDir, 'png');
  const icoDir = join(menuDir, 'ico');
  ensureDirs([svgDir, pngDir, icoDir]);

  const pngSize = tm.pngSize || 64;
  const icoSizes = tm.icoSizes || [16, 24, 32, 48, 64];
  const includeSheet = tm.includeContactSheet !== false;
  const sheetItems = [];

  for (const spec of specs) {
    const svg = buildTrayMenuIconSvg(spec.id);
    writeUtf8(join(svgDir, `${spec.id}.svg`), svg);

    const pngBuf = await renderPng(svg, pngSize);
    writeFileSync(join(pngDir, `${spec.id}.png`), pngBuf);

    const dibFrames = [];
    for (const sz of icoSizes) {
      dibFrames.push(await renderRgba(svg, sz));
    }
    writeFileSync(join(icoDir, `${spec.id}.ico`), encodeDibIco(dibFrames));

    if (includeSheet) {
      sheetItems.push({ ...spec, png64Uri: `data:image/png;base64,${pngBuf.toString('base64')}` });
    }
  }

  if (includeSheet && sheetItems.length > 0) {
    const sheetSvg = buildTrayMenuContactSheetSvg(sheetItems);
    writeFileSync(join(menuDir, 'contact-sheet.png'), await renderPng(sheetSvg, 1440));
  }

  return specs.length;
}

async function generateSocialAssets(rendering) {
  const sc = rendering.social;
  const socialDir = join(SHARED_DIR, 'social-media');
  rmSync(join(SHARED_DIR, 'social'), { recursive: true, force: true });
  rmSync(socialDir, { recursive: true, force: true });
  if (!sc || sc.enabled === false) return 0;

  const allowed = new Set(sc.items || SOCIAL_ICON_SPECS.map((s) => s.id));
  const specs = SOCIAL_ICON_SPECS.filter((s) => allowed.has(s.id));
  if (specs.length === 0) return 0;

  const svgDir = join(socialDir, 'svg');
  const pngDir = join(socialDir, 'png');
  ensureDirs([svgDir, pngDir]);

  const pngSize = sc.pngSize || 64;
  const includeSheet = sc.includeContactSheet !== false;
  const sheetItems = [];

  for (const spec of specs) {
    const svg = buildSocialIconSvg(spec.id);
    writeUtf8(join(svgDir, `${spec.id}.svg`), svg);

    const pngBuf = await renderPng(svg, pngSize);
    writeFileSync(join(pngDir, `${spec.id}.png`), pngBuf);

    if (includeSheet) {
      sheetItems.push({ ...spec, pngUri: `data:image/png;base64,${pngBuf.toString('base64')}` });
    }
  }

  if (includeSheet && sheetItems.length > 0) {
    const sheetSvg = buildSocialContactSheetSvg(sheetItems);
    writeFileSync(join(socialDir, 'contact-sheet.png'), await renderPng(sheetSvg, 1440));
  }

  return specs.length;
}

async function generateBrand(theme, config, shared) {
  const outCfg = config.rendering.outputs;
  const markCfg = config.rendering.mark;
  const ps = config.rendering.previewSheet;
  const iconBase = config.meta.iconBaseName || 'sucrose';
  const [sw, sh] = config.rendering.banner.socialSize || [1280, 640];
  const [hw, hh] = config.rendering.banner.heroSize || [1920, 1080];

  const dir = join(BRANDS_DIR, theme.slug);
  const svgDir = join(dir, 'svg');
  const pngMarkDir = join(dir, 'png', 'mark');
  const pngTileDir = join(dir, 'png', 'app-icon');
  const pngWordmarkDir = join(dir, 'png', 'wordmarks');
  const pngBannerDir = join(dir, 'png', 'banners');
  const winDir = join(dir, 'platforms', 'windows');
  const macDir = join(dir, 'platforms', 'macos');
  const macIconsetDir = join(macDir, 'AppIcon.iconset');
  const linuxRoot = join(dir, 'platforms', 'linux', 'hicolor');

  ensureDirs([
    svgDir,
    pngMarkDir,
    pngTileDir,
    pngWordmarkDir,
    pngBannerDir,
    winDir,
    macIconsetDir,
    join(linuxRoot, 'scalable', 'apps'),
    ...outCfg.linuxHicolorSizes.map((s) => join(linuxRoot, `${s}x${s}`, 'apps')),
  ]);

  // Write per-brand token descriptor
  writeUtf8(
    join(dir, 'theme.json'),
    JSON.stringify(
      {
        brand: config.meta.brandName,
        product: config.meta.productName,
        emblem: config.meta.emblemName,
        slug: theme.slug,
        id: theme.id,
        name: theme.name,
        role: theme.role,
        description: theme.description,
        colors: {
          arm1: { start: theme.arms[0][0], end: theme.arms[0][1] },
          arm2: { start: theme.arms[1][0], end: theme.arms[1][1] },
          arm3: { start: theme.arms[2][0], end: theme.arms[2][1] },
          coreGlow: theme.core,
          tileBackground: { top: theme.tileBg[0], bottom: theme.tileBg[1] },
          accent: theme.accent,
          accentLight: theme.accentLight,
        },
      },
      null,
      2
    ) + '\n'
  );

  // Build SVGs driven by tokens.json (`config.rendering`)
  const svgs = buildBrandSvgs(theme, config.rendering);
  writeUtf8(join(svgDir, 'mark.svg'), svgs.mark);
  writeUtf8(join(svgDir, 'app-icon.svg'), svgs.appIcon);
  writeUtf8(join(svgDir, 'favicon.svg'), svgs.favicon);
  writeUtf8(join(svgDir, 'wordmark-horizontal-light.svg'), svgs.wordmarkHorizontalLight);
  writeUtf8(join(svgDir, 'wordmark-horizontal-dark.svg'), svgs.wordmarkHorizontalDark);
  writeUtf8(join(svgDir, 'wordmark-stacked-light.svg'), svgs.wordmarkStackedLight);
  writeUtf8(join(svgDir, 'wordmark-stacked-dark.svg'), svgs.wordmarkStackedDark);
  writeUtf8(join(svgDir, 'banner-social.svg'), svgs.bannerSocial);
  writeUtf8(join(svgDir, 'banner-hero.svg'), svgs.bannerHero);
  writeUtf8(join(svgDir, 'banner-reddit-desktop.svg'), svgs.bannerRedditDesktop);
  writeUtf8(join(svgDir, 'banner-reddit-mobile.svg'), svgs.bannerRedditMobile);
  writeUtf8(join(linuxRoot, 'scalable', 'apps', `${iconBase}.svg`), svgs.mark);

  // Cache rendered PNG sizes for reuse across containers & Linux hicolor
  const smallMax = markCfg.opticalSmallMaxPx ?? 48;
  const markPngCache = new Map();
  const faviconPngCache = new Map();
  const tilePngCache = new Map();

  for (const sz of outCfg.markPngSizes) {
    const isSmall = sz <= smallMax;
    const srcSvg = isSmall ? svgs.favicon : svgs.mark;
    const buf = await renderPng(srcSvg, sz);
    writeFileSync(join(pngMarkDir, `mark-${sz}.png`), buf);
    if (isSmall) faviconPngCache.set(sz, buf);
    else markPngCache.set(sz, buf);
  }

  const getMarkPng = async (sz) => {
    if (sz <= smallMax) {
      if (!faviconPngCache.has(sz)) faviconPngCache.set(sz, await renderPng(svgs.favicon, sz));
      return faviconPngCache.get(sz);
    }
    if (!markPngCache.has(sz)) markPngCache.set(sz, await renderPng(svgs.mark, sz));
    return markPngCache.get(sz);
  };

  const getTilePng = async (sz) => {
    if (!tilePngCache.has(sz)) tilePngCache.set(sz, await renderPng(svgs.appIcon, sz));
    return tilePngCache.get(sz);
  };

  for (const sz of outCfg.appIconPngSizes) {
    writeFileSync(join(pngTileDir, `app-icon-${sz}.png`), await getTilePng(sz));
  }

  // Render Wordmark & Banner PNGs
  writeFileSync(
    join(pngWordmarkDir, 'wordmark-horizontal-light.png'),
    await renderPng(svgs.wordmarkHorizontalLight, outCfg.wordmarkHorizontalPngWidth)
  );
  writeFileSync(
    join(pngWordmarkDir, 'wordmark-horizontal-dark.png'),
    await renderPng(svgs.wordmarkHorizontalDark, outCfg.wordmarkHorizontalPngWidth)
  );
  writeFileSync(
    join(pngWordmarkDir, 'wordmark-stacked-light.png'),
    await renderPng(svgs.wordmarkStackedLight, outCfg.wordmarkStackedPngWidth)
  );
  writeFileSync(
    join(pngWordmarkDir, 'wordmark-stacked-dark.png'),
    await renderPng(svgs.wordmarkStackedDark, outCfg.wordmarkStackedPngWidth)
  );

  writeFileSync(join(pngBannerDir, `banner-${sw}x${sh}.png`), await renderPng(svgs.bannerSocial, sw));
  writeFileSync(join(pngBannerDir, `banner-${hw}x${hh}.png`), await renderPng(svgs.bannerHero, hw));
  for (const [rw, rh] of config.rendering.banner.redditDesktopSizes || [[1072, 128], [2144, 256]]) {
    writeFileSync(join(pngBannerDir, `banner-reddit-desktop-${rw}x${rh}.png`), await renderPng(svgs.bannerRedditDesktop, rw));
  }
  for (const [rw, rh] of config.rendering.banner.redditMobileSizes || [[1080, 128], [2160, 256]]) {
    writeFileSync(join(pngBannerDir, `banner-reddit-mobile-${rw}x${rh}.png`), await renderPng(svgs.bannerRedditMobile, rw));
  }

  // Windows .ico files
  const winMarkFrames = [];
  const winTileFrames = [];
  const winTrayFrames = [];
  for (const sz of outCfg.windowsIcoSizes) {
    winMarkFrames.push({ size: sz, buffer: await getMarkPng(sz) });
    winTileFrames.push({ size: sz, buffer: await getTilePng(sz) });
  }
  for (const sz of outCfg.windowsTrayIcoSizes) {
    winTrayFrames.push({ size: sz, buffer: await getMarkPng(sz) });
  }
  writeFileSync(join(winDir, `${iconBase}.ico`), encodeIco(winMarkFrames));
  writeFileSync(join(winDir, `${iconBase}-tile.ico`), encodeIco(winTileFrames));
  writeFileSync(join(winDir, 'TrayIcon.ico'), encodeIco(winTrayFrames));

  // macOS .icns + AppIcon.iconset
  const icnsSlots = [];
  for (const slot of ICNS_SLOTS) {
    icnsSlots.push({ type: slot.type, buffer: await getTilePng(slot.size) });
  }
  writeFileSync(join(macDir, `${iconBase}.icns`), encodeIcns(icnsSlots));
  for (const entry of MACOS_ICONSET) {
    writeFileSync(join(macIconsetDir, entry.file), await getTilePng(entry.size));
  }

  // Linux hicolor PNGs
  for (const sz of outCfg.linuxHicolorSizes) {
    writeFileSync(join(linuxRoot, `${sz}x${sz}`, 'apps', `${iconBase}.png`), await getMarkPng(sz));
  }

  // Write themed localized store & download badges (`badges/svg`, `badges/png`)
  await generateBadgesForTheme(theme, config);

  // Write Microsoft Partner Center desktop Store assets (`microsoft-store/`)
  await generateMicrosoftStoreForTheme(theme, config, getMarkPng, svgs);

  // Build single-brand presentation sheet (`preview-sheet.png`, 1440 x 960)
  await buildPreviewSheetForTheme(theme, config, svgs, getMarkPng, getTilePng, shared);

  return {
    svgs,
    mark200: await getMarkPng(256),
    tile140: await getTilePng(128),
    small36: await getMarkPng(36),
    small20: await getMarkPng(24),
  };
}

async function buildPreviewSheetForTheme(theme, config, svgs, getMarkPng, getTilePng, shared) {
  const dir = join(BRANDS_DIR, theme.slug);
  const iconBase = config.meta.iconBaseName || 'sucrose';
  const [sw, sh] = config.rendering.banner.socialSize || [1280, 640];
  const ps = config.rendering.previewSheet;

  const wmVb = svgs.wordmarkHorizontalLight.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
  const wmAspect = wmVb ? Number(wmVb[2]) / Number(wmVb[1]) : 360 / 1280;
  const wmThumbW = wmAspect < 0.22 ? 604 : 456;
  const wmThumbH = Math.round(wmThumbW * wmAspect);
  const wmThumbY = Math.round(427 + (157 - wmThumbH) / 2);

  const wmLightThumb = await renderPng(svgs.wordmarkHorizontalLight, wmThumbW);
  const wmDarkThumb = await renderPng(svgs.wordmarkHorizontalDark, wmThumbW);
  const bannerThumb = await renderPng(svgs.bannerSocial, 512);
  const bannerThumbH = Math.round((512 * sh) / sw);
  const mark220 = await getMarkPng(256);
  const tile200 = await getTilePng(256);

  const fullSub = `${theme.role} — ${theme.description}`;
  const subLines = [];
  if (fullSub.length <= 76) {
    subLines.push(fullSub);
  } else {
    const cut = fullSub.lastIndexOf(' ', 76);
    const splitAt = cut > 30 ? cut : 76;
    subLines.push(fullSub.slice(0, splitAt));
    subLines.push(fullSub.slice(splitAt).trim());
  }

  await renderSheet({
    out: join(dir, 'preview-sheet.png'),
    width: 1440,
    height: 960,
    bg: ps.canvasBg,
    items: [
      // Top studio header
      { kind: 'rect', x: 0, y: 0, w: 1440, h: 124, fill: ps.headerBg },
      { kind: 'rect', x: 0, y: 123, w: 1440, h: 1, fill: '#1E293B' },
      { kind: 'text', x: 40, y: 46, fs: 27, fw: 700, fill: '#F8FAFC', text: `0${theme.index} · ${theme.name}` },
      ...subLines.map((line, idx) => ({
        kind: 'text',
        x: 40,
        y: 78 + idx * 20,
        fs: 14,
        fw: 500,
        fill: '#94A3B8',
        text: line,
      })),

      // Header palette swatches
      { kind: 'rect', x: 760, y: 26, w: 152, h: 72, rx: 10, fill: ps.swatchCardBg, stroke: '#253048' },
      { kind: 'rect', x: 772, y: 38, w: 20, h: 20, rx: 5, fill: theme.arms[0][0], stroke: '#334155' },
      { kind: 'rect', x: 796, y: 38, w: 20, h: 20, rx: 5, fill: theme.arms[0][1], stroke: '#334155' },
      { kind: 'text', x: 824, y: 53, fs: 11, fw: 700, fill: '#94A3B8', text: 'ARM 1' },
      { kind: 'text', x: 772, y: 80, fs: 11, fw: 600, fill: '#E2E8F0', text: `${theme.arms[0][0]} · ${theme.arms[0][1]}` },

      { kind: 'rect', x: 922, y: 26, w: 152, h: 72, rx: 10, fill: ps.swatchCardBg, stroke: '#253048' },
      { kind: 'rect', x: 934, y: 38, w: 20, h: 20, rx: 5, fill: theme.arms[1][0], stroke: '#334155' },
      { kind: 'rect', x: 958, y: 38, w: 20, h: 20, rx: 5, fill: theme.arms[1][1], stroke: '#334155' },
      { kind: 'text', x: 986, y: 53, fs: 11, fw: 700, fill: '#94A3B8', text: 'ARM 2' },
      { kind: 'text', x: 934, y: 80, fs: 11, fw: 600, fill: '#E2E8F0', text: `${theme.arms[1][0]} · ${theme.arms[1][1]}` },

      { kind: 'rect', x: 1084, y: 26, w: 152, h: 72, rx: 10, fill: ps.swatchCardBg, stroke: '#253048' },
      { kind: 'rect', x: 1096, y: 38, w: 20, h: 20, rx: 5, fill: theme.arms[2][0], stroke: '#334155' },
      { kind: 'rect', x: 1120, y: 38, w: 20, h: 20, rx: 5, fill: theme.arms[2][1], stroke: '#334155' },
      { kind: 'text', x: 1148, y: 53, fs: 11, fw: 700, fill: '#94A3B8', text: 'ARM 3' },
      { kind: 'text', x: 1096, y: 80, fs: 11, fw: 600, fill: '#E2E8F0', text: `${theme.arms[2][0]} · ${theme.arms[2][1]}` },

      { kind: 'rect', x: 1246, y: 26, w: 154, h: 72, rx: 10, fill: ps.swatchCardBg, stroke: '#253048' },
      { kind: 'rect', x: 1258, y: 38, w: 20, h: 20, rx: 5, fill: theme.core, stroke: '#334155' },
      { kind: 'rect', x: 1282, y: 38, w: 20, h: 20, rx: 5, fill: theme.tileBg[0], stroke: '#475569' },
      { kind: 'text', x: 1310, y: 53, fs: 11, fw: 700, fill: '#94A3B8', text: 'CORE / BG' },
      { kind: 'text', x: 1258, y: 80, fs: 11, fw: 600, fill: '#E2E8F0', text: `${theme.core} · ${theme.tileBg[0]}` },

      // Left Card: Light surface
      { kind: 'rect', x: 40, y: 152, w: 660, h: 432, rx: 18, fill: ps.lightCardBg, stroke: '#D8DFEC' },
      { kind: 'text', x: 68, y: 186, fs: 12, fw: 700, fill: '#64748B', ls: '1', text: ps.lightSectionTitle },
      { kind: 'img', x: 76, y: 206, size: 212, pngBuffer: mark220 },
      { kind: 'img', x: 344, y: 268, size: 64, pngBuffer: await getMarkPng(64) },
      { kind: 'img', x: 432, y: 284, size: 48, pngBuffer: await getMarkPng(48) },
      { kind: 'img', x: 504, y: 300, size: 32, pngBuffer: await getMarkPng(32) },
      { kind: 'img', x: 560, y: 308, size: 24, pngBuffer: await getMarkPng(24) },
      { kind: 'img', x: 608, y: 316, size: 16, pngBuffer: await getMarkPng(16) },
      { kind: 'text', x: 344, y: 356, fs: 12, fw: 600, fill: '#64748B', text: '64px     48px     32px   24px  16px' },
      { kind: 'rect', x: 68, y: 426, w: 604, h: 1, fill: '#CBD5E1' },
      { kind: 'img', x: 68, y: wmThumbY, w: wmThumbW, h: wmThumbH, pngBuffer: wmLightThumb },

      // Right Card: Dark surface
      { kind: 'rect', x: 740, y: 152, w: 660, h: 432, rx: 18, fill: ps.darkCardBg, stroke: '#222B42' },
      { kind: 'text', x: 768, y: 186, fs: 12, fw: 700, fill: '#94A3B8', ls: '1', text: ps.darkSectionTitle },
      { kind: 'img', x: 774, y: 210, size: 196, pngBuffer: tile200 },
      { kind: 'img', x: 1006, y: 212, size: 192, pngBuffer: mark220 },
      { kind: 'img', x: 1244, y: 256, size: 48, pngBuffer: await getMarkPng(48) },
      { kind: 'img', x: 1312, y: 272, size: 32, pngBuffer: await getMarkPng(32) },
      { kind: 'img', x: 1244, y: 326, size: 64, pngBuffer: await getTilePng(64) },
      { kind: 'rect', x: 768, y: 426, w: 604, h: 1, fill: '#1E293B' },
      { kind: 'img', x: 768, y: wmThumbY, w: wmThumbW, h: wmThumbH, pngBuffer: wmDarkThumb },

      // Bottom Left: Social Banner
      { kind: 'rect', x: 40, y: 608, w: 560, h: 312, rx: 18, fill: ps.darkCardBg, stroke: '#222B42' },
      { kind: 'text', x: 64, y: 638, fs: 12, fw: 700, fill: '#94A3B8', ls: '1', text: `${ps.bannerSectionTitle} (${sw}×${sh})` },
      { kind: 'img', x: 64, y: 652, w: 512, h: Math.min(256, bannerThumbH), rx: 10, pngBuffer: bannerThumb },

      // Bottom Middle: Shared Monochrome Stencils
      { kind: 'rect', x: 628, y: 608, w: 366, h: 312, rx: 18, fill: ps.darkCardBg, stroke: '#222B42' },
      { kind: 'text', x: 654, y: 638, fs: 12, fw: 700, fill: '#94A3B8', ls: '1', text: ps.monoSectionTitle },
      { kind: 'rect', x: 654, y: 658, w: 150, h: 150, rx: 12, fill: ps.lightCardBg },
      { kind: 'img', x: 675, y: 679, size: 108, pngBuffer: shared.monoDarkPreview },
      { kind: 'rect', x: 818, y: 658, w: 150, h: 150, rx: 12, fill: '#0B0E17', stroke: '#253048' },
      { kind: 'img', x: 839, y: 679, size: 108, pngBuffer: shared.monoLightPreview },
      { kind: 'rect', x: 654, y: 824, w: 314, h: 72, rx: 10, fill: '#181F31' },
      { kind: 'img', x: 672, y: 840, size: 40, pngBuffer: shared.monoPausedPreview },
      { kind: 'text', x: 726, y: 856, fs: 13, fw: 600, fill: '#E2E8F0', text: 'Shared Paused & Menu Template' },
      { kind: 'text', x: 726, y: 876, fs: 12, fw: 500, fill: '#94A3B8', text: 'TrayIconGray.ico · TrayIconTemplate' },

      // Bottom Right: Specifications
      { kind: 'rect', x: 1022, y: 608, w: 378, h: 312, rx: 18, fill: ps.darkCardBg, stroke: '#222B42' },
      { kind: 'text', x: 1048, y: 638, fs: 12, fw: 700, fill: '#94A3B8', ls: '1', text: ps.platformSectionTitle },
      { kind: 'text', x: 1048, y: 678, fs: 14, fw: 700, fill: '#F8FAFC', text: 'Windows (.ico)' },
      { kind: 'text', x: 1048, y: 698, fs: 12, fw: 500, fill: '#94A3B8', text: `${iconBase}.ico · ${iconBase}-tile.ico · TrayIcon.ico` },
      { kind: 'text', x: 1048, y: 736, fs: 14, fw: 700, fill: '#F8FAFC', text: 'macOS (.icns & .iconset)' },
      { kind: 'text', x: 1048, y: 756, fs: 12, fw: 500, fill: '#94A3B8', text: `${iconBase}.icns (icp4..ic10) · 10 PNG iconset` },
      { kind: 'text', x: 1048, y: 794, fs: 14, fw: 700, fill: '#F8FAFC', text: 'Linux (hicolor)' },
      { kind: 'text', x: 1048, y: 814, fs: 12, fw: 500, fill: '#94A3B8', text: `16..512px ${iconBase}.png + scalable SVG` },
      { kind: 'text', x: 1048, y: 852, fs: 14, fw: 700, fill: '#F8FAFC', text: 'Tokens & Lockups' },
      { kind: 'text', x: 1048, y: 872, fs: 12, fw: 500, fill: '#94A3B8', text: 'Horizontal/Stacked SVGs, Banners, theme.json' },
    ],
  });
}

function createThemePngGetters(theme, config, svgs) {
  const dir = join(BRANDS_DIR, theme.slug);
  const pngMarkDir = join(dir, 'png', 'mark');
  const pngTileDir = join(dir, 'png', 'app-icon');
  const smallMax = config.rendering.mark.opticalSmallMaxPx ?? 48;

  const getMarkPng = async (sz) => {
    const file = join(pngMarkDir, `mark-${sz}.png`);
    try {
      return readFileSync(file);
    } catch {
      return renderPng(sz <= smallMax ? svgs.favicon : svgs.mark, sz);
    }
  };
  const getTilePng = async (sz) => {
    const file = join(pngTileDir, `app-icon-${sz}.png`);
    try {
      return readFileSync(file);
    } catch {
      return renderPng(svgs.appIcon, sz);
    }
  };
  return { getMarkPng, getTilePng };
}

async function renderSharedSheetSprites(monoSvgs) {
  return {
    monoDarkPreview: await renderPng(monoSvgs.dark, 140),
    monoLightPreview: await renderPng(monoSvgs.light, 140),
    monoPausedPreview: await renderPng(monoSvgs.paused, 140),
  };
}

async function generateWordmarksForTheme(theme, config, shared) {
  const dir = join(BRANDS_DIR, theme.slug);
  const svgDir = join(dir, 'svg');
  const pngWordmarkDir = join(dir, 'png', 'wordmarks');
  ensureDirs([svgDir, pngWordmarkDir]);

  const outCfg = config.rendering.outputs;
  const svgs = buildBrandSvgs(theme, config.rendering);

  writeUtf8(join(svgDir, 'wordmark-horizontal-light.svg'), svgs.wordmarkHorizontalLight);
  writeUtf8(join(svgDir, 'wordmark-horizontal-dark.svg'), svgs.wordmarkHorizontalDark);
  writeUtf8(join(svgDir, 'wordmark-stacked-light.svg'), svgs.wordmarkStackedLight);
  writeUtf8(join(svgDir, 'wordmark-stacked-dark.svg'), svgs.wordmarkStackedDark);

  writeFileSync(
    join(pngWordmarkDir, 'wordmark-horizontal-light.png'),
    await renderPng(svgs.wordmarkHorizontalLight, outCfg.wordmarkHorizontalPngWidth)
  );
  writeFileSync(
    join(pngWordmarkDir, 'wordmark-horizontal-dark.png'),
    await renderPng(svgs.wordmarkHorizontalDark, outCfg.wordmarkHorizontalPngWidth)
  );
  writeFileSync(
    join(pngWordmarkDir, 'wordmark-stacked-light.png'),
    await renderPng(svgs.wordmarkStackedLight, outCfg.wordmarkStackedPngWidth)
  );
  writeFileSync(
    join(pngWordmarkDir, 'wordmark-stacked-dark.png'),
    await renderPng(svgs.wordmarkStackedDark, outCfg.wordmarkStackedPngWidth)
  );

  const { getMarkPng, getTilePng } = createThemePngGetters(theme, config, svgs);
  await buildPreviewSheetForTheme(theme, config, svgs, getMarkPng, getTilePng, shared);
  return 4;
}

async function generateBadgesForTheme(theme, config) {
  const bCfg = config.rendering.badges;
  const dir = join(BRANDS_DIR, theme.slug);
  const badgeSvgDir = join(dir, 'badges', 'svg');
  const badgePngDir = join(dir, 'badges', 'png');
  rmSync(join(dir, 'badges'), { recursive: true, force: true });
  ensureDirs([badgeSvgDir, badgePngDir]);

  const pngWidth = bCfg.pngWidth || bCfg.size?.[0] || 500;
  let count = 0;

  for (const [locale, locData] of Object.entries(bCfg.locales || {})) {
    for (const [providerId, providerCfg] of Object.entries(bCfg.providers || {})) {
      const entry = locData[providerId];
      if (!entry) continue;
      for (const mode of bCfg.modes || ['dark', 'light']) {
        const stem = `${providerId}-${locale}-${mode}`;
        const svg = buildStoreBadgeSvg(
          theme,
          { providerId, providerCfg, locale, entry, mode },
          config.rendering
        );
        writeUtf8(join(badgeSvgDir, `${stem}.svg`), svg);
        writeFileSync(join(badgePngDir, `${stem}.png`), await renderPng(svg, pngWidth));
        count++;
      }
    }
  }
  return count;
}

function shouldGenerateStoreForTheme(theme, msCfg) {
  if (!msCfg || msCfg.enabled === false) return false;
  if (!msCfg.themes || msCfg.themes === 'all') return true;
  return Array.isArray(msCfg.themes) && msCfg.themes.includes(theme.slug);
}

async function generateMicrosoftStoreForTheme(theme, config, getMarkPng = null, prebuiltSvgs = null) {
  const msCfg = config.rendering.microsoftStore;
  const storeRoot = join(BRANDS_DIR, theme.slug, 'microsoft-store');
  rmSync(storeRoot, { recursive: true, force: true });
  if (!shouldGenerateStoreForTheme(theme, msCfg)) return { clean: 0, branded: 0 };

  const variants = msCfg.variants || ['clean', 'branded'];
  const prefix = msCfg.filePrefix ?? 'Logo-';
  const smallMax = msCfg.faviconMaxPx ?? 48;
  const storeSvgDir = join(storeRoot, 'svg');
  ensureDirs([storeSvgDir, ...variants.map((v) => join(storeRoot, v))]);

  const svgs = prebuiltSvgs || buildBrandSvgs(theme, config.rendering);
  const renderMarkSquare = async (sz) => {
    if (getMarkPng) return getMarkPng(sz);
    return renderPng(sz <= smallMax ? svgs.favicon : svgs.mark, sz);
  };

  let cleanCount = 0;
  let brandedCount = 0;

  if (variants.includes('clean')) {
    const cleanDir = join(storeRoot, 'clean');
    for (const sz of msCfg.squareSizes || []) {
      writeFileSync(join(cleanDir, `${prefix}${sz}x${sz}.png`), await renderMarkSquare(sz));
      cleanCount++;
    }
    for (const sc of msCfg.scenes || []) {
      const [w, h] = sc.size;
      const svg = buildMicrosoftStoreSceneSvg(
        theme,
        { width: w, height: h, layout: sc.layout, variant: 'clean' },
        config.rendering
      );
      writeUtf8(join(storeSvgDir, `clean-${w}x${h}.svg`), svg);
      writeFileSync(join(cleanDir, `${prefix}${w}x${h}.png`), await renderPng(svg, w));
      cleanCount++;
    }
  }

  if (variants.includes('branded')) {
    const brandedDir = join(storeRoot, 'branded');
    const tileSvg = buildMicrosoftStoreTileSvg(theme, 1080, config.rendering);
    writeUtf8(join(storeSvgDir, 'store-tile-square.svg'), tileSvg);
    for (const sz of msCfg.tileSizes || []) {
      writeFileSync(join(brandedDir, `${prefix}${sz}x${sz}.png`), await renderPng(tileSvg, sz));
      brandedCount++;
    }
    for (const sc of msCfg.scenes || []) {
      const [w, h] = sc.size;
      const svg = buildMicrosoftStoreSceneSvg(
        theme,
        { width: w, height: h, layout: sc.layout, variant: 'branded' },
        config.rendering
      );
      writeUtf8(join(storeSvgDir, `branded-${w}x${h}.svg`), svg);
      writeFileSync(join(brandedDir, `${prefix}${w}x${h}.png`), await renderPng(svg, w));
      brandedCount++;
    }
  }

  return { clean: cleanCount, branded: brandedCount };
}

async function generateBannersForTheme(theme, config, shared = null) {
  const dir = join(BRANDS_DIR, theme.slug);
  const svgDir = join(dir, 'svg');
  const pngBannerDir = join(dir, 'png', 'banners');
  ensureDirs([svgDir, pngBannerDir]);

  const svgs = buildBrandSvgs(theme, config.rendering);
  const [sw, sh] = config.rendering.banner.socialSize || [1280, 640];
  const [hw, hh] = config.rendering.banner.heroSize || [1920, 1080];
  const rdSizes = config.rendering.banner.redditDesktopSizes || [[1072, 128], [2144, 256]];
  const rmSizes = config.rendering.banner.redditMobileSizes || [[1080, 128], [2160, 256]];

  writeUtf8(join(svgDir, 'banner-social.svg'), svgs.bannerSocial);
  writeUtf8(join(svgDir, 'banner-hero.svg'), svgs.bannerHero);
  writeUtf8(join(svgDir, 'banner-reddit-desktop.svg'), svgs.bannerRedditDesktop);
  writeUtf8(join(svgDir, 'banner-reddit-mobile.svg'), svgs.bannerRedditMobile);

  writeFileSync(join(pngBannerDir, `banner-${sw}x${sh}.png`), await renderPng(svgs.bannerSocial, sw));
  writeFileSync(join(pngBannerDir, `banner-${hw}x${hh}.png`), await renderPng(svgs.bannerHero, hw));
  for (const [rw, rh] of rdSizes) {
    writeFileSync(join(pngBannerDir, `banner-reddit-desktop-${rw}x${rh}.png`), await renderPng(svgs.bannerRedditDesktop, rw));
  }
  for (const [rw, rh] of rmSizes) {
    writeFileSync(join(pngBannerDir, `banner-reddit-mobile-${rw}x${rh}.png`), await renderPng(svgs.bannerRedditMobile, rw));
  }
  if (shared) {
    const { getMarkPng, getTilePng } = createThemePngGetters(theme, config, svgs);
    await buildPreviewSheetForTheme(theme, config, svgs, getMarkPng, getTilePng, shared);
  }
  return 2 + rdSizes.length + rmSizes.length;
}

async function generateRepoBannerAssets(config) {
  const rb = config.rendering.repoBanner;
  const bannerDir = join(SHARED_DIR, 'banners');
  rmSync(bannerDir, { recursive: true, force: true });
  if (rb && rb.enabled === false) return;

  ensureDirs([bannerDir]);
  const [sw] = rb?.size || config.rendering.banner?.socialSize || [1280, 640];
  const svg = buildRepoSocialBannerSvg(config);
  writeUtf8(join(bannerDir, 'github-social-preview.svg'), svg);
  writeFileSync(join(bannerDir, 'github-social-preview.png'), await renderPng(svg, sw));
}

async function generateOverviewAssets(config) {
  const cols = config.rendering.overview.columns || 3;
  const overviewSvg = buildOverviewSvg(config.themes, config.rendering);
  writeUtf8(join(ROOT, 'overview-9-themes.svg'), overviewSvg);
  writeFileSync(join(ROOT, 'overview-9-themes.png'), await renderPng(overviewSvg, cols * 480));
}

function writePortal(config, svgsBySlug, monoSvgs) {
  const defaultSlug = config.themes.some((t) => t.slug === config.meta.defaultTheme)
    ? config.meta.defaultTheme
    : config.themes[0].slug;
  const iconBase = config.meta.iconBaseName || 'sucrose';
  copyFileSync(join(BRANDS_DIR, defaultSlug, 'platforms', 'windows', `${iconBase}.ico`), join(ROOT, 'favicon.ico'));

  writeUtf8(
    join(ROOT, 'index.html'),
    buildBrandPortalHtml({
      meta: config.meta,
      rendering: config.rendering,
      themes: config.themes,
      svgsBySlug,
      monoSvgs,
    })
  );
}

async function main() {
  const config = loadTokensConfig(ROOT);

  if (process.argv.includes('--overview-only')) {
    console.log('Generating pure-vector overview-9-themes.svg & overview-9-themes.png from tokens.json ...');
    await generateOverviewAssets(config);
    console.log('Done (--overview-only).');
    return;
  }

  const readExistingSvgs = () => {
    const svgsBySlug = {};
    for (const theme of config.themes) {
      svgsBySlug[theme.slug] = readFileSync(join(BRANDS_DIR, theme.slug, 'svg', 'mark.svg'), 'utf8');
    }
    const monoSvgs = {
      current: readFileSync(join(SHARED_DIR, 'svg', 'mark-mono.svg'), 'utf8'),
      dark: readFileSync(join(SHARED_DIR, 'svg', 'mark-mono-dark.svg'), 'utf8'),
      light: readFileSync(join(SHARED_DIR, 'svg', 'mark-mono-light.svg'), 'utf8'),
      paused: readFileSync(join(SHARED_DIR, 'svg', 'mark-mono-paused.svg'), 'utf8'),
    };
    return { svgsBySlug, monoSvgs };
  };

  if (process.argv.includes('--badges-only')) {
    console.log('Generating localized store badges from tokens.json ...');
    let totalBadges = 0;
    for (const theme of config.themes) {
      totalBadges += await generateBadgesForTheme(theme, config);
    }
    const { svgsBySlug, monoSvgs } = readExistingSvgs();
    writePortal(config, svgsBySlug, monoSvgs);
    console.log(`Done (--badges-only): ${totalBadges} SVG + ${totalBadges} PNG badges across ${config.themes.length} themes.`);
    return;
  }

  if (process.argv.includes('--discord-only')) {
    console.log('Generating shared Discord Rich Presence assets (animals, robots & monsters) from tokens.json ...');
    const counts = await generateDiscordCritters(config.rendering);
    const { svgsBySlug, monoSvgs } = readExistingSvgs();
    writePortal(config, svgsBySlug, monoSvgs);
    console.log(`Done (--discord-only): ${counts.animals} animals + ${counts.robots} robots + ${counts.monsters} monsters in shared/discord/.`);
    return;
  }

  if (process.argv.includes('--tray-only')) {
    console.log('Generating shared Launcher tray menu assets from tokens.json ...');
    const count = await generateTrayMenuAssets(config.rendering);
    const { svgsBySlug, monoSvgs } = readExistingSvgs();
    writePortal(config, svgsBySlug, monoSvgs);
    console.log(`Done (--tray-only): ${count} tray menu icons (SVG + PNG + DIB ICO) in shared/tray/menu/.`);
    return;
  }

  if (process.argv.includes('--social-only')) {
    console.log('Generating shared Portal social media assets from tokens.json ...');
    const count = await generateSocialAssets(config.rendering);
    const { svgsBySlug, monoSvgs } = readExistingSvgs();
    writePortal(config, svgsBySlug, monoSvgs);
    console.log(`Done (--social-only): ${count} social platform icons (SVG + PNG + contact sheet) in shared/social-media/.`);
    return;
  }

  if (process.argv.includes('--store-only')) {
    const themeArg = process.argv.find((a) => a.startsWith('--theme='));
    const targetSlug = themeArg ? themeArg.slice('--theme='.length) : null;
    const targets = targetSlug ? config.themes.filter((t) => t.slug === targetSlug) : config.themes;
    if (targetSlug && targets.length === 0) {
      throw new Error(`Unknown theme slug for --theme=: "${targetSlug}"`);
    }
    console.log('Generating Microsoft Store Partner Center assets from tokens.json ...');
    let totalClean = 0;
    let totalBranded = 0;
    for (const theme of targets) {
      process.stdout.write(`  [store] ${theme.slug} ... `);
      const res = await generateMicrosoftStoreForTheme(theme, config);
      totalClean += res.clean;
      totalBranded += res.branded;
      console.log(`clean=${res.clean} branded=${res.branded}`);
    }
    console.log(`Done (--store-only): ${totalClean} clean + ${totalBranded} branded PNGs across ${targets.length} theme(s).`);
    return;
  }

  if (process.argv.includes('--wordmarks-only')) {
    const themeArg = process.argv.find((a) => a.startsWith('--theme='));
    const targetSlug = themeArg ? themeArg.slice('--theme='.length) : null;
    const targets = targetSlug ? config.themes.filter((t) => t.slug === targetSlug) : config.themes;
    if (targetSlug && targets.length === 0) {
      throw new Error(`Unknown theme slug for --theme=: "${targetSlug}"`);
    }
    console.log('Generating wordmark lockups & preview sheets from tokens.json ...');
    const { svgsBySlug, monoSvgs } = readExistingSvgs();
    const shared = await renderSharedSheetSprites(monoSvgs);
    let count = 0;
    for (const theme of targets) {
      count += await generateWordmarksForTheme(theme, config, shared);
    }
    writePortal(config, svgsBySlug, monoSvgs);
    console.log(`Done (--wordmarks-only): ${count} lockup PNGs/SVGs + preview sheets across ${targets.length} theme(s).`);
    return;
  }

  if (process.argv.includes('--banners-only')) {
    const themeArg = process.argv.find((a) => a.startsWith('--theme='));
    const targetSlug = themeArg ? themeArg.slice('--theme='.length) : null;
    const targets = targetSlug ? config.themes.filter((t) => t.slug === targetSlug) : config.themes;
    if (targetSlug && targets.length === 0) {
      throw new Error(`Unknown theme slug for --theme=: "${targetSlug}"`);
    }
    console.log('Generating social, hero, and Reddit banners + preview sheets from tokens.json ...');
    const { svgsBySlug, monoSvgs } = readExistingSvgs();
    const shared = await renderSharedSheetSprites(monoSvgs);
    let count = 0;
    for (const theme of targets) {
      count += await generateBannersForTheme(theme, config, shared);
    }
    writePortal(config, svgsBySlug, monoSvgs);
    console.log(`Done (--banners-only): ${count} banner PNGs + SVGs + preview sheets across ${targets.length} theme(s).`);
    return;
  }

  if (process.argv.includes('--repo-banner-only')) {
    console.log('Generating shared/banners/github-social-preview.{svg,png} from tokens.json ...');
    await generateRepoBannerAssets(config);
    console.log('Done (--repo-banner-only).');
    return;
  }

  if (process.argv.includes('--portal-only')) {
    const { svgsBySlug, monoSvgs } = readExistingSvgs();
    writePortal(config, svgsBySlug, monoSvgs);
    console.log('Rebuilt index.html cleanly from tokens.json (--portal-only).');
    return;
  }

  console.log('Building Sucrose Brand Kit from tokens.json into', ROOT);

  // Clean previous generated assets while keeping scripts/, tokens.json, and schema intact
  rmSync(SHARED_DIR, { recursive: true, force: true });
  rmSync(BRANDS_DIR, { recursive: true, force: true });

  const shared = await generateShared(config.rendering);
  await generateRepoBannerAssets(config);
  const brandThumbs = [];
  const svgsBySlug = {};

  for (const theme of config.themes) {
    process.stdout.write(`  [brand] ${theme.slug} ... `);
    const res = await generateBrand(theme, config, shared);
    brandThumbs.push(res);
    svgsBySlug[theme.slug] = res.svgs.mark;
    console.log('ok');
  }

  console.log('  [overview] generating 9-theme SVG & PNG ...');
  await generateOverviewAssets(config);

  console.log('  [portal] building index.html ...');
  writePortal(config, svgsBySlug, {
    current: shared.monoCurrent,
    dark: shared.monoDark,
    light: shared.monoLight,
    paused: shared.monoPaused,
  });

  console.log('Done! All assets generated cleanly from tokens.json.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
