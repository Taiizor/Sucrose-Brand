/**
 * Runtime loader and schema validator for `tokens.json`.
 * `tokens.json` is the single source of truth for brand metadata, SVG/PNG rendering options,
 * export size matrices, portal configuration, and theme palettes.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const DEFAULT_META = {
  defaultTheme: '05-aurora-nordic',
  iconBaseName: 'sucrose',
};

export const DEFAULT_RENDERING = {
  typography: {
    fontFamily: "'Segoe UI', 'Inter', 'SF Pro Display', system-ui, -apple-system, sans-serif",
    wordmarkText: 'Sucrose',
    horizontalSubtitle: 'Wallpaper Engine',
    stackedSubtitle: 'WALLPAPER ENGINE',
    wordmarkLetterSpacing: -4,
    wordmarkColorLight: '#0F172A',
    wordmarkColorDark: '#F8FAFC',
    subtitleColorLight: '#475569',
    subtitleColorDark: '#94A3B8',
  },
  banner: {
    headline: 'Sucrose',
    subtitle: 'Wallpaper Engine',
    tagline: 'Brings your desktop to life',
    headlineColor: '#F8FAFC',
    subtitleColor: '#E2E8F0',
    taglineColor: '#94A3B8',
    pillTextColor: '#E2E8F0',
    platforms: ['Windows', 'macOS', 'Linux'],
    platformSeparator: '  ·  ',
    socialSize: [1280, 640],
    heroSize: [1920, 1080],
    redditDesktopSizes: [
      [1072, 128],
      [2144, 256],
    ],
    redditMobileSizes: [
      [1080, 128],
      [2160, 256],
    ],
    glowPrimaryOpacity: 0.24,
    glowSecondaryOpacity: 0.12,
    ringOpacity: 0.07,
    showRings: true,
    showSubtitle: false,
    showAccentBar: true,
    showPlatformPill: true,
    showThemeLabel: true,
    themeLabelSuffix: 'Palette',
  },
  mark: {
    dOut: 198,
    rotationDeg: 0,
    scale: 1.06,
    smallScaleMultiplier: 1.12,
    opticalSmallMaxPx: 48,
    tileMarkScale: 0.78,
    tilePadding: 32,
    tileRadius: 216,
    tileGlowOpacity: 0.14,
    tileTrimOpacityTop: 0.24,
    castShadowOffset: 10,
    overlapShadowColor: '#0B1024',
    overlapShadowOpacity: 0.18,
    glassHighlightColor: '#FFFFFF',
    glassHighlightOpacity: 0.46,
    glassHighlightWidth: 6,
    monoDarkColor: '#0F172A',
    monoLightColor: '#FFFFFF',
    monoPausedColor: '#64748B',
    monoPausedOpacity: 0.85,
    monoGapWidth: 32,
  },
  overview: {
    showHeader: false,
    columns: 3,
    headerTitle: 'SUCROSE WALLPAPER ENGINE — 9 BRAND THEMES',
    headerSubtitle: 'Kinetic Notch Geometric Mark · Native Windows, macOS & Linux Identity',
    canvasBg: '#090C14',
    headerBg: '#0D111C',
    lightCellBg: '#F3F5FA',
    darkCellBg: '#111623',
  },
  previewSheet: {
    canvasBg: '#090C14',
    headerBg: '#0D111C',
    lightCardBg: '#F4F6FA',
    darkCardBg: '#111623',
    swatchCardBg: '#151B2B',
    lightSectionTitle: 'PRIMARY MARK & OPTICAL SCALES · LIGHT SURFACE',
    darkSectionTitle: 'APP ICON SQUIRCLE & DARK LOCKUP',
    bannerSectionTitle: 'SOCIAL & REPO BANNER',
    monoSectionTitle: 'MONOCHROME & PAUSED',
    platformSectionTitle: 'INCLUDED PLATFORM ASSETS',
  },
  portal: {
    title: 'Sucrose Wallpaper Engine — Brand Kit',
    subtitle: 'Kinetic Notch identity system across 9 color themes for Windows, macOS & Linux',
    defaultColorMode: 'system',
    cssVarPrefix: 'sucrose',
    lightStageBg: '#F4F6FA',
    darkStageBg: '#0D111A',
  },
  outputs: {
    markPngSizes: [16, 24, 32, 48, 64, 96, 128, 150, 256, 300, 512, 1024],
    appIconPngSizes: [64, 128, 256, 512, 1024],
    windowsIcoSizes: [16, 24, 32, 48, 64, 128, 256],
    windowsTrayIcoSizes: [16, 24, 32, 48, 64],
    linuxHicolorSizes: [16, 24, 32, 48, 64, 128, 256, 512],
    wordmarkHorizontalPngWidth: 2400,
    wordmarkStackedPngWidth: 1000,
  },
  badges: {
    size: [500, 148],
    pngWidth: 500,
    radius: 22,
    fontFamily: "'Segoe UI', 'Microsoft YaHei UI', 'Yu Gothic UI', 'Malgun Gothic', 'Inter', system-ui, sans-serif",
    borderOpacity: 0.72,
    glowOpacity: 0.22,
    showAccentBar: true,
    showSucroseMark: true,
    modes: ['dark', 'light'],
    providers: {
      github: { icon: 'github', defaultTitle: 'GitHub' },
      microsoft: { icon: 'microsoft', defaultTitle: 'Microsoft' },
      sourceforge: { icon: 'sourceforge', defaultTitle: 'SourceForge' },
      sucrose: { icon: 'sucrose', defaultTitle: 'Sucrose' },
    },
    locales: {
      'en-GB': {
        label: 'English (UK)',
        github: { caption: 'Get it from', title: 'GitHub', titleFirst: false },
        microsoft: { caption: 'Get it from', title: 'Microsoft', titleFirst: false },
        sourceforge: { caption: 'Get it from', title: 'SourceForge', titleFirst: false },
        sucrose: { caption: 'Get it from', title: 'Sucrose', titleFirst: false },
      },
      'ja-JP': {
        label: 'Japanese',
        github: { caption: 'から入手', title: 'GitHub', titleFirst: true },
        microsoft: { caption: 'から入手', title: 'Microsoft', titleFirst: true },
        sourceforge: { caption: 'から入手', title: 'SourceForge', titleFirst: true },
        sucrose: { caption: 'から入手', title: 'Sucrose', titleFirst: true },
      },
      'tr-TR': {
        label: 'Turkish',
        github: { caption: 'Edinin', title: "GitHub'dan", titleFirst: true },
        microsoft: { caption: 'Alın', title: "Microsoft'tan", titleFirst: true },
        sourceforge: { caption: 'Edinin', title: "SourceForge'dan", titleFirst: true },
        sucrose: { caption: 'Edinin', title: "Sucrose'dan", titleFirst: true },
      },
      'zh-CN': {
        label: 'Chinese (Simplified)',
        github: { caption: '获取', title: 'GitHub', titleFirst: true },
        microsoft: { caption: '获取', title: 'Microsoft', titleFirst: true },
        sourceforge: { caption: '获取', title: 'SourceForge', titleFirst: true },
        sucrose: { caption: '获取', title: 'Sucrose', titleFirst: true },
      },
    },
  },
  microsoftStore: {
    enabled: true,
    themes: 'all',
    filePrefix: 'Logo-',
    faviconMaxPx: 48,
    includePlatformPill: false,
    variants: ['clean', 'branded'],
    squareSizes: [32, 48, 50, 64, 71, 96, 128, 150, 180, 256, 300, 358, 414, 500, 512, 584, 800, 1000, 1024, 1080, 1200, 1440, 1920, 2000, 2048, 2160, 2400, 3840, 4096],
    tileSizes: [150, 300, 358, 414, 584, 1000, 1080, 2160],
    scenes: [
      { size: [414, 180], layout: 'compact-wide' },
      { size: [584, 800], layout: 'portrait-poster' },
      { size: [1000, 800], layout: 'box-landscape' },
      { size: [1440, 2160], layout: 'portrait-poster' },
      { size: [1920, 1080], layout: 'hero' },
      { size: [2400, 1200], layout: 'hero' },
      { size: [3840, 2160], layout: 'hero' },
    ],
  },
  discord: {
    enabled: true,
    size: 512,
    includeContactSheet: true,
    animals: {
      enabled: true,
      collections: ['cat', 'axolotl', 'fox', 'frog', 'panda', 'penguin', 'bunny', 'shiba', 'owl'],
    },
    robots: {
      enabled: true,
      collections: ['cyber-bot', 'neko-bot', 'crt-bot', 'astro-bot', 'sprout-bot', 'music-bot', 'mech-bot', 'dino-bot', 'pixel-bot'],
    },
    monsters: {
      enabled: true,
      collections: ['cyclops', 'horn', 'slime', 'ghost', 'tentacle', 'triclops', 'golem', 'imp', 'puff'],
    },
  },
  trayMenu: {
    enabled: true,
    pngSize: 64,
    icoSizes: [16, 24, 32, 48, 64],
    includeContactSheet: true,
    items: [
      'DashboardLayout',
      'LightOn',
      'LightOff',
      'Fire',
      'Change',
      'ColorPalette',
      'Engineering',
      'TestTube',
      'Sent',
      'Reload',
      'Exit',
      'UpdateCheck',
      'WallpaperChange',
    ],
  },
  social: {
    enabled: true,
    pngSize: 64,
    includeContactSheet: true,
    items: ['Email', 'YouTube', 'Facebook', 'Instagram', 'Twitter', 'Reddit', 'LinkedIn'],
  },
  repoBanner: {
    enabled: true,
    size: [1280, 640],
    repository: 'Taiizor/Sucrose-Brand',
    title: 'Sucrose',
    subtitle: 'Brand Kit & Visual Identity',
    headline: 'Logos, Icon Systems, Store Art & Tokens',
    tagline: 'Reproducible vector brand assets for Windows, macOS & Linux',
    matrixHeader: 'themes[0..8] · Kinetic Notch Matrix',
    defaultBadgeSuffix: 'DEFAULT',
    formatsLabel: 'SVG  ·  PNG  ·  ICO  ·  ICNS  ·  JSON SCHEMA',
    chips: ['9 Color Themes', '108 Discord', 'Tray & Social', 'tokens.json'],
    showGrid: true,
    gridOpacity: 0.055,
    showRings: true,
    showDefaultBadge: true,
    canvasStartColor: '#0D1426',
    canvasMidColor: '#090E1C',
    canvasEndColor: '#050811',
    cardStartColor: '#141D34',
    cardEndColor: '#0B1120',
    headlineColor: '#F8FAFC',
    subtitleColor: '#CBD5E1',
    taglineColor: '#94A3B8',
  },
};

const HEX_RE = /^#[0-9A-Fa-f]{6}$/;
const LOCALE_RE = /^[a-z]{2,3}-([A-Z]{2}|[0-9]{3})$/;
const VALID_ICONS = new Set(['github', 'microsoft', 'sourceforge', 'sucrose']);
const VALID_STORE_LAYOUTS = new Set(['hero', 'portrait-poster', 'box-landscape', 'compact-wide']);
const VALID_STORE_VARIANTS = new Set(['clean', 'branded']);
const VALID_DISCORD_ANIMALS = new Set(['cat', 'axolotl', 'fox', 'frog', 'panda', 'penguin', 'bunny', 'shiba', 'owl']);
const VALID_DISCORD_ROBOTS = new Set(['cyber-bot', 'neko-bot', 'crt-bot', 'astro-bot', 'sprout-bot', 'music-bot', 'mech-bot', 'dino-bot', 'pixel-bot']);
const VALID_DISCORD_MONSTERS = new Set(['cyclops', 'horn', 'slime', 'ghost', 'tentacle', 'triclops', 'golem', 'imp', 'puff']);
const VALID_TRAY_MENU_ITEMS = new Set(['DashboardLayout', 'LightOn', 'LightOff', 'Fire', 'Change', 'ColorPalette', 'Engineering', 'TestTube', 'Sent', 'Reload', 'Exit', 'UpdateCheck', 'WallpaperChange']);
const VALID_SOCIAL_ITEMS = new Set(['Email', 'YouTube', 'Facebook', 'Instagram', 'Twitter', 'Reddit', 'LinkedIn']);

function assertHex(val, label) {
  if (typeof val !== 'string' || !HEX_RE.test(val)) {
    throw new Error(`Invalid hex color for ${label}: ${JSON.stringify(val)}`);
  }
}

/** Validates parsed tokens object against the `tokens.schema.json` contract. */
export function validateTokensConfig(raw) {
  if (!raw || typeof raw !== 'object' || !raw.meta || !Array.isArray(raw.themes) || raw.themes.length === 0) {
    throw new Error('tokens.json must define `meta` object and non-empty `themes` array.');
  }
  for (const field of ['brandName', 'productName', 'subtitle', 'emblemName', 'platforms', 'version']) {
    if (!raw.meta[field]) throw new Error(`tokens.json missing meta.${field}`);
  }
  for (const t of raw.themes) {
    if (!t.slug || !t.id || !t.name || !Array.isArray(t.arms) || t.arms.length !== 3 || !Array.isArray(t.tileBg) || t.tileBg.length !== 2) {
      throw new Error(`Invalid theme entry in tokens.json: ${JSON.stringify(t?.slug || t?.id || t)}`);
    }
    t.arms.forEach((pair, i) => {
      assertHex(pair[0], `${t.slug}.arms[${i}][0]`);
      assertHex(pair[1], `${t.slug}.arms[${i}][1]`);
    });
    assertHex(t.core, `${t.slug}.core`);
    assertHex(t.tileBg[0], `${t.slug}.tileBg[0]`);
    assertHex(t.tileBg[1], `${t.slug}.tileBg[1]`);
    assertHex(t.accent, `${t.slug}.accent`);
    assertHex(t.accentLight, `${t.slug}.accentLight`);
  }
  if (raw.meta.defaultTheme && !raw.themes.some((t) => t.slug === raw.meta.defaultTheme)) {
    throw new Error(`meta.defaultTheme "${raw.meta.defaultTheme}" does not match any theme slug.`);
  }
  const b = raw.rendering?.badges;
  if (b) {
    if (b.providers) {
      for (const [pid, pcfg] of Object.entries(b.providers)) {
        if (!pcfg || !VALID_ICONS.has(pcfg.icon) || !pcfg.defaultTitle) {
          throw new Error(`Invalid badge provider "${pid}" in tokens.json`);
        }
      }
    }
    if (b.locales) {
      for (const [loc, lcfg] of Object.entries(b.locales)) {
        if (!LOCALE_RE.test(loc)) {
          throw new Error(`Badge locale key "${loc}" must use BCP-47 <lang>-<REGION> form (e.g. en-GB, tr-TR, ja-JP, zh-CN).`);
        }
        if (!lcfg || !lcfg.label) {
          throw new Error(`Badge locale "${loc}" must specify a non-empty label.`);
        }
      }
    }
  }
  const ms = raw.rendering?.microsoftStore;
  if (ms) {
    if (ms.themes !== undefined && ms.themes !== 'all') {
      if (!Array.isArray(ms.themes) || ms.themes.length === 0) {
        throw new Error('rendering.microsoftStore.themes must be "all" or a non-empty array of theme slugs.');
      }
      const slugSet = new Set(raw.themes.map((t) => t.slug));
      for (const s of ms.themes) {
        if (!slugSet.has(s)) throw new Error(`rendering.microsoftStore.themes unknown slug: "${s}"`);
      }
    }
    if (ms.variants) {
      for (const v of ms.variants) {
        if (!VALID_STORE_VARIANTS.has(v)) throw new Error(`Invalid microsoftStore variant "${v}"`);
      }
    }
    if (ms.scenes) {
      for (const sc of ms.scenes) {
        if (!sc || !Array.isArray(sc.size) || sc.size.length !== 2 || !VALID_STORE_LAYOUTS.has(sc.layout)) {
          throw new Error(`Invalid microsoftStore scene entry: ${JSON.stringify(sc)}`);
        }
      }
    }
  }
  const dc = raw.rendering?.discord;
  if (dc) {
    if (dc.animals?.collections) {
      for (const sp of dc.animals.collections) {
        if (!VALID_DISCORD_ANIMALS.has(sp)) {
          throw new Error(`Invalid Discord animal species "${sp}" in tokens.json`);
        }
      }
    }
    if (dc.robots?.collections) {
      for (const rb of dc.robots.collections) {
        if (!VALID_DISCORD_ROBOTS.has(rb)) {
          throw new Error(`Invalid Discord robot series "${rb}" in tokens.json`);
        }
      }
    }
    if (dc.monsters?.collections) {
      for (const mn of dc.monsters.collections) {
        if (!VALID_DISCORD_MONSTERS.has(mn)) {
          throw new Error(`Invalid Discord monster species "${mn}" in tokens.json`);
        }
      }
    }
  }
  const tm = raw.rendering?.trayMenu;
  if (tm?.items) {
    for (const item of tm.items) {
      if (!VALID_TRAY_MENU_ITEMS.has(item)) {
        throw new Error(`Invalid trayMenu item "${item}" in tokens.json`);
      }
    }
  }
  const sc = raw.rendering?.social;
  if (sc?.items) {
    for (const item of sc.items) {
      if (!VALID_SOCIAL_ITEMS.has(item)) {
        throw new Error(`Invalid social item "${item}" in tokens.json`);
      }
    }
  }
}

/** Loads `tokens.json` from disk, validates it, and merges rendering/output defaults. */
export function loadTokensConfig(rootDir) {
  const raw = JSON.parse(readFileSync(join(rootDir, 'tokens.json'), 'utf8'));
  validateTokensConfig(raw);

  const meta = { ...DEFAULT_META, ...raw.meta };
  const r = raw.rendering || {};
  const bIn = r.badges || {};
  const rendering = {
    typography: { ...DEFAULT_RENDERING.typography, ...(r.typography || {}) },
    banner: { ...DEFAULT_RENDERING.banner, ...(r.banner || {}) },
    mark: { ...DEFAULT_RENDERING.mark, ...(r.mark || {}) },
    overview: { ...DEFAULT_RENDERING.overview, ...(r.overview || {}) },
    previewSheet: { ...DEFAULT_RENDERING.previewSheet, ...(r.previewSheet || {}) },
    portal: { ...DEFAULT_RENDERING.portal, ...(r.portal || {}) },
    outputs: { ...DEFAULT_RENDERING.outputs, ...(r.outputs || {}) },
    badges: {
      ...DEFAULT_RENDERING.badges,
      ...bIn,
      providers: bIn.providers || DEFAULT_RENDERING.badges.providers,
      locales: bIn.locales || DEFAULT_RENDERING.badges.locales,
    },
    microsoftStore: {
      ...DEFAULT_RENDERING.microsoftStore,
      ...(r.microsoftStore || {}),
    },
    discord: {
      ...DEFAULT_RENDERING.discord,
      ...(r.discord || {}),
      animals: {
        ...DEFAULT_RENDERING.discord.animals,
        ...(r.discord?.animals || {}),
      },
      robots: {
        ...DEFAULT_RENDERING.discord.robots,
        ...(r.discord?.robots || {}),
      },
      monsters: {
        ...DEFAULT_RENDERING.discord.monsters,
        ...(r.discord?.monsters || {}),
      },
    },
    trayMenu: {
      ...DEFAULT_RENDERING.trayMenu,
      ...(r.trayMenu || {}),
    },
    social: {
      ...DEFAULT_RENDERING.social,
      ...(r.social || {}),
    },
    repoBanner: {
      ...DEFAULT_RENDERING.repoBanner,
      ...(r.repoBanner || {}),
    },
  };

  for (const [grpName, grp] of Object.entries(rendering)) {
    for (const [k, v] of Object.entries(grp)) {
      if (k.endsWith('Color') || k.endsWith('Bg') || k.endsWith('ColorLight') || k.endsWith('ColorDark')) {
        assertHex(v, `rendering.${grpName}.${k}`);
      }
    }
  }

  return {
    schema: raw.$schema,
    meta,
    rendering,
    themes: raw.themes,
  };
}
