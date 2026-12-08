/**
 * Generates the interactive offline-capable Brand Kit & Theme Explorer (`index.html`)
 * driven by `tokens.json` (`meta`, `rendering`, `themes`) and built per Modern Web Guidance.
 */

import { DISCORD_CRITTER_SPECS, DISCORD_ROBOT_SPECS, DISCORD_MONSTER_SPECS } from './discord-factory.mjs';
import { TRAY_MENU_ICON_SPECS } from './tray-menu-factory.mjs';
import { SOCIAL_ICON_SPECS } from './social-factory.mjs';
import { getHorizontalWordmarkMetrics } from './svg-factory.mjs';
import { WEB_FONT } from './fonts.mjs';
import { kitArchiveName } from './bundle.mjs';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildBrandPortalHtml({ meta, rendering, themes, svgsBySlug, monoSvgs }) {
  const safeJson = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c');
  const pCfg = rendering.portal;
  const defaultSlug = meta.defaultTheme;
  const iconBase = meta.iconBaseName;
  const [sw, sh] = rendering.banner.socialSize;
  const [hw, hh] = rendering.banner.heroSize;
  const redditDesktopSizes = rendering.banner.redditDesktopSizes;
  const redditMobileSizes = rendering.banner.redditMobileSizes;
  const [rdw, rdh] = redditDesktopSizes[0];
  const [rmw, rmh] = redditMobileSizes[0];
  const badgesCfg = rendering.badges;
  const badgeLocales = Object.entries(badgesCfg.locales).map(([code, data]) => ({
    code,
    label: data.label,
    providers: Object.keys(badgesCfg.providers).filter((pid) => Boolean(data[pid])),
  }));
  const defaultMode = pCfg.defaultColorMode === 'dark' ? 'dark' : pCfg.defaultColorMode === 'light' ? 'light' : 'light dark';
  const wmMetrics = getHorizontalWordmarkMetrics(rendering.typography);
  const wmAspect = wmMetrics.height / wmMetrics.width;
  const wmDisplayW = wmMetrics.hasLongTitle ? 576 : 360;
  const wmDisplayH = Math.round(wmDisplayW * wmAspect);
  const siteUrl = pCfg.siteUrl;
  // Split "Product - Brand Kit" titles so narrow screens can stack them instead of wrapping at the separator.
  const titleParts = pCfg.title.match(/^(.+?)(\s+[-–—·|]\s+)(.+)$/);
  const titleHtml = titleParts
    ? `<span class="brand-title-main">${escapeHtml(titleParts[1])}</span><span class="brand-title-sep" aria-hidden="true">${escapeHtml(titleParts[2])}</span><span class="brand-title-sub">${escapeHtml(titleParts[3])}</span>`
    : escapeHtml(pCfg.title);

  const tmCfg = rendering.trayMenu;
  const allowedTray = new Set(tmCfg.items);
  const trayMenuItems = !tmCfg.enabled ? [] : TRAY_MENU_ICON_SPECS.filter((s) => allowedTray.has(s.id));
  const trayMenuCardsHtml = trayMenuItems
    .map(
      (item) => `
      <div class="tray-menu-card">
        <div class="tray-dual-preview">
          <div class="tray-half tray-half-light" title="Light ContextMenuStrip (#F8F8F8)">
            <img src="shared/tray/menu/svg/${item.id}.svg" alt="${escapeHtml(item.label)} (Light 40px)" width="40" height="40" loading="lazy">
            <img src="shared/tray/menu/svg/${item.id}.svg" alt="" width="20" height="20" loading="lazy">
          </div>
          <div class="tray-half tray-half-dark" title="Dark ContextMenuStrip (#323232)">
            <img src="shared/tray/menu/svg/${item.id}.svg" alt="${escapeHtml(item.label)} (Dark 40px)" width="40" height="40" loading="lazy">
            <img src="shared/tray/menu/svg/${item.id}.svg" alt="" width="20" height="20" loading="lazy">
          </div>
        </div>
        <div class="tray-card-meta">
          <strong>${escapeHtml(item.label)}</strong>
          <span><code>${escapeHtml(item.resourceKey)}</code> · ${escapeHtml(item.command)}</span>
        </div>
        <div class="dl-links dl-links--quiet">
          <a class="dl-chip" href="shared/tray/menu/svg/${item.id}.svg" download>SVG</a>
          <a class="dl-chip" href="shared/tray/menu/png/${item.id}.png" download>64 PNG</a>
          <a class="dl-chip" href="shared/tray/menu/ico/${item.id}.ico" download>.ico</a>
        </div>
      </div>`
    )
    .join('\n');
  const trayMenuHtml = trayMenuItems.length
    ? `
  <section id="tray-menu" aria-labelledby="tray-menu-title">
    <div class="section-head">
      <div>
        <h2 id="tray-menu-title">Shared Launcher Tray Menu Icons (${trayMenuItems.length})</h2>
        <p>Unified replacements for <code>Sucrose.Shared.Launcher/Assets</code> (excluding TrayIcon logos) — <code>shared/tray/menu/</code></p>
      </div>
      <a class="btn" href="shared/tray/menu/contact-sheet.png" download="sucrose-tray-menu-icons.png">Contact Sheet PNG</a>
    </div>
    <div class="tray-menu-grid">
      ${trayMenuCardsHtml}
    </div>
  </section>`
    : '';

  const scCfg = rendering.social;
  const allowedSocial = new Set(scCfg.items);
  const socialItems = !scCfg.enabled ? [] : SOCIAL_ICON_SPECS.filter((s) => allowedSocial.has(s.id));
  const socialCardsHtml = socialItems
    .map(
      (item) => `
      <div class="tray-menu-card">
        <div class="tray-dual-preview">
          <div class="tray-half tray-half-light" title="Light Portal Surface (#F8F8F8)">
            <img src="shared/social-media/svg/${item.id}.svg" alt="${escapeHtml(item.label)} (Light 40px)" width="40" height="40" loading="lazy">
            <img src="shared/social-media/svg/${item.id}.svg" alt="" width="32" height="32" loading="lazy">
          </div>
          <div class="tray-half tray-half-dark" title="Dark Portal Surface (#202020)">
            <img src="shared/social-media/svg/${item.id}.svg" alt="${escapeHtml(item.label)} (Dark 40px)" width="40" height="40" loading="lazy">
            <img src="shared/social-media/svg/${item.id}.svg" alt="" width="32" height="32" loading="lazy">
          </div>
        </div>
        <div class="tray-card-meta">
          <strong>${escapeHtml(item.label)}</strong>
          <span><code>${escapeHtml(item.target)}</code></span>
        </div>
        <div class="dl-links dl-links--quiet">
          <a class="dl-chip" href="shared/social-media/svg/${item.id}.svg" download>SVG</a>
          <a class="dl-chip" href="shared/social-media/png/${item.id}.png" download>64 PNG</a>
        </div>
      </div>`
    )
    .join('\n');
  const socialHtml = socialItems.length
    ? `
  <section id="social" aria-labelledby="social-title">
    <div class="section-head">
      <div>
        <h2 id="social-title">Shared Portal Social Icons (${socialItems.length})</h2>
        <p>Unified circular Soft Glass coins for <code>Sucrose.Portal/Assets/Social</code> — <code>shared/social-media/</code></p>
      </div>
      <a class="btn" href="shared/social-media/contact-sheet.png" download="sucrose-social-icons.png">Contact Sheet PNG</a>
    </div>
    <div class="tray-menu-grid">
      ${socialCardsHtml}
    </div>
  </section>`
    : '';

  const dcCfg = rendering.discord;
  const filterDiscord = (catalog, grpCfg) => {
    if (!dcCfg.enabled || !grpCfg.enabled) return [];
    const allowed = new Set(grpCfg.collections);
    return catalog.filter((s) => allowed.has(s.species));
  };
  const discordAnimals = filterDiscord(DISCORD_CRITTER_SPECS, dcCfg.animals);
  const discordRobots = filterDiscord(DISCORD_ROBOT_SPECS, dcCfg.robots);
  const discordMonsters = filterDiscord(DISCORD_MONSTER_SPECS, dcCfg.monsters);

  const discordCategories = [
    { id: 'animals', label: 'Animals', subPath: 'shared/discord/animals', dlName: 'sucrose-discord-animals.png', items: discordAnimals },
    { id: 'robots', label: 'Robots', subPath: 'shared/discord/robots', dlName: 'sucrose-discord-robots.png', items: discordRobots },
    { id: 'monsters', label: 'Monsters', subPath: 'shared/discord/monsters', dlName: 'sucrose-discord-monsters.png', items: discordMonsters },
  ].filter((c) => c.items.length > 0);
  const totalDiscordCount = discordCategories.reduce((sum, c) => sum + c.items.length, 0);
  const defaultDiscordCat = discordCategories[0] || null;
  const discordTabButtons = discordCategories
    .map(
      (cat, idx) => `
        <button
          type="button"
          class="theme-tab"
          role="tab"
          id="dtab-${cat.id}"
          data-discord-cat="${cat.id}"
          aria-controls="discord-panel"
          aria-selected="${idx === 0 ? 'true' : 'false'}"
          ${idx === 0 ? 'focusgroupstart' : ''}
        >
          <span class="tab-label">${escapeHtml(cat.label)} (${cat.items.length})</span>
        </button>`
    )
    .join('\n');
  const discordHtml = defaultDiscordCat
    ? `
  <section id="discord" aria-labelledby="discord-title">
    <div class="section-head">
      <div>
        <h2 id="discord-title">Shared Discord Rich Presence Assets (${totalDiscordCount})</h2>
        <p>Theme-independent 512×512 circle-safe vectors — <code id="discord-subpath">${defaultDiscordCat.subPath}/</code></p>
      </div>
      <a class="btn" id="discord-sheet-dl" href="${defaultDiscordCat.subPath}/contact-sheet.png" download="${defaultDiscordCat.dlName}">Contact Sheet PNG</a>
    </div>
    <div class="tablist-wrap">
      <div class="tablist" focusgroup="tablist nomemory" role="tablist" aria-label="Discord Rich Presence Categories" data-scroll-fade>
        ${discordTabButtons}
      </div>
    </div>
    <div id="discord-panel" role="tabpanel" aria-labelledby="dtab-${defaultDiscordCat.id}" tabindex="0">
      <div class="panel-surface">
        <div class="critter-grid" id="discord-critter-grid"></div>
      </div>
    </div>
  </section>`
    : '';

  const sectionNavLinks = [
    ['explorer', 'Explorer'],
    ['all-themes', 'All Themes'],
    ['usage', 'Usage'],
    ['shared', 'Shared'],
    trayMenuItems.length ? ['tray-menu', 'Tray Menu'] : null,
    socialItems.length ? ['social', 'Social Icons'] : null,
    defaultDiscordCat ? ['discord', 'Discord'] : null,
  ]
    .filter(Boolean)
    .map(([id, label]) => `<a href="#${id}">${label}</a>`)
    .join('');

  const defaultTheme = themes.find((t) => t.slug === defaultSlug);
  const repoUrl = `https://github.com/${rendering.repoBanner.repository}`;
  const markSrc = `brands/${defaultSlug}/svg/mark.svg`;
  // Built by `bun run bundle` and published next to the portal by the Pages workflow.
  const kitZipHref = `dist/${kitArchiveName(meta.version)}`;
  const armVars = defaultTheme.arms.map((arm, i) => `--a${i + 1}:${arm[0]}`).join(';');
  const iconSvg = (paths) =>
    `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
  const downloadIcon = iconSvg('<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>');
  const githubIcon =
    '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 16 16" fill="currentColor"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>';
  const crossIcon = '<svg aria-hidden="true" width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>';

  const heroStats = [
    [themes.length, 'Color themes'],
    [meta.platforms.length, 'Platforms'],
    [trayMenuItems.length + socialItems.length, 'Tray &amp; social icons'],
    [totalDiscordCount, 'Discord assets'],
  ]
    .filter(([count]) => count > 0)
    .map(([count, label]) => `<li><strong>${count}</strong>${label}</li>`)
    .join('');

  const usageCfg = pCfg.usage;
  const clearSpacePct = Math.round(usageCfg.clearSpaceRatio * 100);
  const minLockupH = Math.round(usageCfg.minLockupWidthPx * wmAspect);
  const dontItems = [
    ['stretch', 'Stretch or squash it'],
    ['rotate', 'Rotate it'],
    ['recolor', 'Recolor it outside the themes'],
    ['effects', 'Add shadows, glows, or outlines'],
    ['opacity', 'Fade it or lower its opacity'],
    ['busy', 'Put it on a busy background'],
  ];
  const dontCardsHtml = dontItems
    .map(
      ([id, label]) => `
      <li>
        <div class="dont-stage dont-${id}${id === 'busy' ? ' busy-bg' : ''}">
          <img data-theme-mark src="${markSrc}" alt="" width="72" height="72" loading="lazy">
        </div>
        <span>${label}</span>
      </li>`
    )
    .join('');
  const usageHtml = `
  <section id="usage" aria-labelledby="usage-title" style="${armVars}">
    <div class="section-head">
      <div>
        <h2 id="usage-title">Usage Guidelines</h2>
        <p>Rules that keep the ${escapeHtml(meta.emblemName)} mark recognizable in every theme</p>
      </div>
    </div>
    <div class="usage-grid">
      <figure class="usage-card">
        <div class="usage-stage">
          <div class="cs-zone">
            <img data-theme-mark src="${markSrc}" alt="Mark inside its clear-space boundary" width="150" height="150" loading="lazy">
            <span class="cs-x cs-x--top" aria-hidden="true">x</span>
            <span class="cs-x cs-x--left" aria-hidden="true">x</span>
          </div>
        </div>
        <figcaption>
          <strong>Clear space</strong>
          <span>Keep at least x = ${clearSpacePct}% of the mark's width free on every side. <code>mark.svg</code> already includes this space, so don't crop it.</span>
        </figcaption>
      </figure>
      <figure class="usage-card">
        <div class="usage-stage usage-minsize stage-light">
          <div class="min-item">
            <img data-theme-mark src="${markSrc}" alt="Mark at ${usageCfg.minMarkPx} px" width="${usageCfg.minMarkPx}" height="${usageCfg.minMarkPx}" loading="lazy">
            <span>${usageCfg.minMarkPx} px</span>
          </div>
          <div class="min-item">
            <img data-theme-wordmark="light" src="brands/${defaultSlug}/svg/wordmark-horizontal-light.svg" alt="Horizontal lockup at ${usageCfg.minLockupWidthPx} px wide" width="${usageCfg.minLockupWidthPx}" height="${minLockupH}" loading="lazy">
            <span>${usageCfg.minLockupWidthPx} px</span>
          </div>
        </div>
        <figcaption>
          <strong>Minimum size</strong>
          <span>Don't show the mark below ${usageCfg.minMarkPx} px or the horizontal lockup narrower than ${usageCfg.minLockupWidthPx} px. At smaller sizes, use the mark alone.</span>
        </figcaption>
      </figure>
      <figure class="usage-card">
        <div class="usage-stage usage-bg">
          <div class="stage-light"><img data-theme-mark src="${markSrc}" alt="Color mark on a light surface" width="64" height="64" loading="lazy"></div>
          <div class="stage-dark"><img data-theme-mark src="${markSrc}" alt="Color mark on a dark surface" width="64" height="64" loading="lazy"></div>
          <div class="busy-bg"><img src="shared/svg/mark-mono-light.svg" alt="Monochrome mark on a busy background" width="64" height="64" loading="lazy"></div>
        </div>
        <figcaption>
          <strong>Backgrounds</strong>
          <span>Use the color mark on plain light or dark surfaces. On photos and busy backgrounds, switch to the monochrome mark.</span>
        </figcaption>
      </figure>
    </div>
    <h3 class="dont-title"><span class="dont-icon">${crossIcon}</span>Don't</h3>
    <ul class="dont-grid">
      ${dontCardsHtml}
    </ul>
  </section>`;

  const payload = {
    meta,
    portalConfig: {
      defaultSlug,
      iconBase,
      cssVarPrefix: pCfg.cssVarPrefix,
      bannerSocialName: `banner-${sw}x${sh}.png`,
      bannerHeroName: `banner-${hw}x${hh}.png`,
      redditDesktopNames: redditDesktopSizes.map(([w, h]) => `banner-reddit-desktop-${w}x${h}.png`),
      redditMobileNames: redditMobileSizes.map(([w, h]) => `banner-reddit-mobile-${w}x${h}.png`),
      badgeLocales,
      badgeModes: badgesCfg.modes,
      updater: rendering.updater.enabled
        ? { styles: rendering.updater.backgrounds.map((bg) => bg.style), pngSizes: rendering.updater.pngSizes }
        : null,
      installer: rendering.installer.enabled
        ? { scenes: rendering.installer.scenes.map((s) => ({ name: s.name, size: s.size, pngWidths: s.pngWidths })) }
        : null,
    },
    themes,
    svgs: svgsBySlug,
    mono: monoSvgs,
    discordCategories,
  };

  const tabButtons = themes
    .map(
      (t) => {
        const isDef = t.slug === defaultSlug;
        return `
        <button
          type="button"
          class="theme-tab"
          role="tab"
          id="tab-${t.slug}"
          data-theme-slug="${t.slug}"
          aria-selected="${isDef ? 'true' : 'false'}"
          ${isDef ? 'focusgroupstart' : ''}
        >
          <span class="tab-dots" aria-hidden="true" style="forced-color-adjust:none">
            <span style="background:${t.arms[0][0]}"></span>
            <span style="background:${t.arms[1][0]}"></span>
            <span style="background:${t.arms[2][0]}"></span>
          </span>
          <span class="tab-label">0${t.index}. ${t.name}</span>
        </button>`;
      }
    )
    .join('\n');

  const quickGridCards = themes
    .map(
      (t) => `
        <button type="button" class="overview-card" data-jump-theme="${t.slug}">
          <div class="overview-stage">
            <img src="brands/${t.slug}/svg/mark.svg" alt="${t.name} mark" width="112" height="112" loading="lazy">
            <img src="brands/${t.slug}/svg/app-icon.svg" alt="${t.name} app icon" width="84" height="84" loading="lazy">
          </div>
          <div class="overview-meta">
            <strong>0${t.index}. ${t.name}</strong>
            <span>${t.role}</span>
            <div class="swatch-bar" aria-hidden="true" style="forced-color-adjust:none">
              <i style="background:linear-gradient(135deg,${t.arms[0][0]},${t.arms[0][1]})"></i>
              <i style="background:linear-gradient(135deg,${t.arms[1][0]},${t.arms[1][1]})"></i>
              <i style="background:linear-gradient(135deg,${t.arms[2][0]},${t.arms[2][1]})"></i>
            </div>
          </div>
        </button>`
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="${defaultMode}">
<meta name="robots" content="noai, noimageai">
<meta name="description" content="${escapeHtml(pCfg.subtitle)}">
<meta name="theme-color" content="#f3f5fa" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0b0e17" media="(prefers-color-scheme: dark)">
<link rel="canonical" href="${siteUrl}">
<meta property="og:url" content="${siteUrl}">
<meta property="og:title" content="${escapeHtml(rendering.portal.title)}">
<meta property="og:description" content="${escapeHtml(rendering.portal.subtitle)}">
<meta property="og:type" content="website">
<meta property="og:image" content="${siteUrl}shared/banners/github-social-preview.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${siteUrl}shared/banners/github-social-preview.png">
<link rel="icon" type="image/svg+xml" id="fav-svg" href="brands/${defaultSlug}/svg/favicon.svg">
<link rel="icon" type="image/png" sizes="48x48" id="fav-48" href="brands/${defaultSlug}/png/mark/mark-48.png">
<link rel="icon" type="image/png" sizes="32x32" id="fav-32" href="brands/${defaultSlug}/png/mark/mark-32.png">
<link rel="icon" type="image/png" sizes="16x16" id="fav-16" href="brands/${defaultSlug}/png/mark/mark-16.png">
<link rel="icon" href="favicon.ico" sizes="any">
<link rel="apple-touch-icon" sizes="256x256" id="fav-apple" href="brands/${defaultSlug}/png/app-icon/app-icon-256.png">
<link rel="preload" href="${WEB_FONT.file}" as="font" type="font/woff2" crossorigin>
<script>
try {
  document.querySelector('meta[name="color-scheme"]').content =
    localStorage.getItem('sucrose-brand-scheme') ?? '${defaultMode}';
} catch {}
</script>
<title>${escapeHtml(rendering.portal.title)}</title>
<style>
  @font-face {
    font-family: '${WEB_FONT.family}';
    src: url('${WEB_FONT.file}') format('woff2');
    font-weight: 100 900;
    font-style: normal;
    font-display: swap;
    unicode-range: ${WEB_FONT.unicodeRange};
  }

  :root {
    --font-sans: ${rendering.typography.fontFamily};
    --font-mono: ui-monospace, 'Cascadia Mono', 'Cascadia Code', Consolas, monospace;
    --dot-ring: light-dark(rgb(15 23 42 / 0.22), rgb(255 255 255 / 0.16));
    --bg: light-dark(#f3f5fa, #0b0e17);
    --surface: light-dark(#ffffff, #121726);
    --surface-alt: light-dark(#eef2f8, #192034);
    --text: light-dark(#0f172a, #f1f5f9);
    --muted: light-dark(#475569, #94a3b8);
    --border: light-dark(#cbd5e1, #263149);
    --accent: light-dark(#2563eb, #60a5fa);
    --accent-fg: light-dark(#ffffff, #081120);
    --success: light-dark(#15803d, #4ade80);
    --danger: light-dark(#b91c1c, #f87171);

    /* One type scale and one corner-radius scale for the whole portal. */
    --fs-2xs: 0.75rem;
    --fs-xs: 0.8125rem;
    --fs-sm: 0.875rem;
    --fs-md: 1rem;
    --fs-lg: 1.25rem;
    --fs-xl: 1.5rem;
    --fs-2xl: 2rem;
    --fs-display: clamp(2.5rem, 6vw, 4rem);
    --r-xs: 4px;
    --r-sm: 8px;
    --r-md: 12px;
    --r-lg: 16px;
    --r-pill: 999px;

    color-scheme: light dark;
    scrollbar-color: light-dark(#94a3b8, #334155) light-dark(#e2e8f0, #0f172a);
    accent-color: var(--accent);
  }

  @media (prefers-color-scheme: dark) {
    :root {
      --bg: #0b0e17;
      --surface: #121726;
      --surface-alt: #192034;
      --text: #f1f5f9;
      --muted: #94a3b8;
      --border: #263149;
      --accent: #60a5fa;
      --accent-fg: #081120;
      --dot-ring: rgb(255 255 255 / 0.16);
    }
  }

  :root:has(> head > meta[name="color-scheme"][content="dark"]) {
    color-scheme: dark;
    --bg: #0b0e17;
    --surface: #121726;
    --surface-alt: #192034;
    --text: #f1f5f9;
    --muted: #94a3b8;
    --border: #263149;
    --accent: #60a5fa;
    --accent-fg: #081120;
    --dot-ring: rgb(255 255 255 / 0.16);
  }

  :root:has(> head > meta[name="color-scheme"][content="light"]) {
    color-scheme: light;
    --bg: #f3f5fa;
    --surface: #ffffff;
    --surface-alt: #eef2f8;
    --text: #0f172a;
    --muted: #475569;
    --border: #cbd5e1;
    --accent: #2563eb;
    --accent-fg: #ffffff;
    --dot-ring: rgb(15 23 42 / 0.22);
  }

  @supports not (scrollbar-color: auto) {
    html::-webkit-scrollbar { width: 12px; height: 12px; }
    html::-webkit-scrollbar-thumb { background: var(--border); }
    html::-webkit-scrollbar-track { background: var(--bg); }
  }

  *, *::before, *::after { box-sizing: border-box; }

  html { scrollbar-gutter: stable; }

  @media (prefers-reduced-motion: no-preference) {
    html { scroll-behavior: smooth; }
  }

  body {
    margin: 0;
    background: var(--bg);
    color: var(--text);
    font-family: var(--font-sans);
    line-height: 1.5;
  }

  img, svg { display: block; max-inline-size: 100%; }

  code, pre { font-family: var(--font-mono); }

  .shell {
    inline-size: min(1400px, 100%);
    margin-inline: auto;
    padding-inline: clamp(1rem, 3vw, 2.25rem);
    padding-block: 1.75rem 4rem;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 2rem;
  }

  .shell > *,
  .panel-surface,
  .panel-surface > *,
  .tablist-wrap,
  .showcase-grid > *,
  .token-block {
    min-inline-size: 0;
  }

  .site-bar {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    grid-template-areas: "brand nav actions";
    align-items: center;
    gap: 0.75rem 1.5rem;
    padding-block-end: 1rem;
    border-block-end: 1px solid var(--border);
  }

  .site-brand {
    grid-area: brand;
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    color: var(--text);
    font-size: var(--fs-md);
    font-weight: 700;
    letter-spacing: -0.01em;
    text-decoration: none;
    white-space: nowrap;
  }

  .site-brand-sub { color: var(--muted); font-weight: 600; }

  .site-nav {
    grid-area: nav;
    display: flex;
    gap: 0.15rem;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .site-nav a {
    flex: none;
    padding: 0.4rem 0.7rem;
    border-radius: var(--r-sm);
    color: var(--muted);
    font-size: var(--fs-sm);
    font-weight: 600;
    text-decoration: none;
  }

  .site-nav a:hover { color: var(--text); background: var(--surface-alt); }

  .site-actions {
    grid-area: actions;
    display: flex;
    gap: 0.5rem;
  }

  .hero {
    display: grid;
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
    align-items: center;
    gap: 2rem 3rem;
    padding-block: clamp(1rem, 4vw, 3rem) clamp(0.5rem, 2vw, 1.5rem);
  }

  .hero-title {
    margin: 0;
    display: grid;
    gap: 0.4rem;
    font-size: var(--fs-display);
    font-weight: 800;
    line-height: 1.05;
    letter-spacing: -0.035em;
  }

  .hero-title .brand-title-main {
    font-size: var(--fs-lg);
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.01em;
    color: var(--muted);
  }

  .hero-title .brand-title-sep { display: none; }

  .hero-lead {
    margin: 1.1rem 0 0;
    max-inline-size: 36rem;
    color: var(--muted);
    font-size: var(--fs-lg);
    line-height: 1.5;
  }

  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin-block-start: 1.75rem;
  }

  .hero-stats {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem 2.5rem;
    margin: 2rem 0 0;
    padding: 1.25rem 0 0;
    list-style: none;
    border-block-start: 1px solid var(--border);
  }

  .hero-stats li {
    display: grid;
    font-size: var(--fs-xs);
    color: var(--muted);
  }

  .hero-stats strong {
    color: var(--text);
    font-size: var(--fs-xl);
    font-weight: 700;
    letter-spacing: -0.02em;
  }

  .hero-art {
    position: relative;
    justify-self: center;
    inline-size: 100%;
    max-inline-size: 400px;
    aspect-ratio: 1;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: radial-gradient(circle, color-mix(in srgb, var(--glow) 30%, transparent), transparent 68%);
  }

  .hero-art::before,
  .hero-art::after {
    content: "";
    position: absolute;
    border-radius: 50%;
    border: 1px solid color-mix(in srgb, var(--glow) 35%, transparent);
  }

  .hero-art::before { inset: 13%; }
  .hero-art::after { inset: 0; border-style: dashed; opacity: 0.55; }

  .hero-art img {
    position: relative;
    inline-size: 64%;
    block-size: auto;
  }

  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }

  .controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.65rem;
  }

  .btn, .copy-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.45rem;
    min-inline-size: 24px;
    min-block-size: 36px;
    padding: 0.45rem 0.85rem;
    border-radius: var(--r-sm);
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font: inherit;
    font-size: var(--fs-sm);
    font-weight: 600;
    text-decoration: none;
    cursor: pointer;
    transition: border-color 0.15s, background-color 0.15s;
  }

  .btn:hover, .copy-button:hover { border-color: var(--accent); }

  .btn-primary {
    background: var(--accent);
    border-color: var(--accent);
    color: var(--accent-fg);
  }

  .btn-primary:hover { background: color-mix(in srgb, var(--accent) 86%, var(--text)); }

  .btn-lg {
    min-block-size: 44px;
    padding-inline: 1.1rem;
    font-size: var(--fs-md);
  }

  .btn-meta { font-size: var(--fs-xs); font-weight: 500; opacity: 0.8; }

  .btn-icon {
    inline-size: 36px;
    padding: 0;
  }

  .btn-ghost {
    border-color: transparent;
    background: transparent;
    color: var(--muted);
  }

  .btn-ghost:hover { color: var(--text); border-color: var(--border); }
  .btn:focus-visible, .copy-button:focus-visible, .theme-tab:focus-visible, .overview-card:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .scheme-toggle .label-light { display: none; }
  .scheme-toggle .label-dark { display: inline-flex; }
  @media (prefers-color-scheme: dark) {
    .scheme-toggle .label-light { display: inline-flex; }
    .scheme-toggle .label-dark { display: none; }
  }
  :root:has(> head > meta[name="color-scheme"][content="dark"]) .scheme-toggle .label-light { display: inline-flex; }
  :root:has(> head > meta[name="color-scheme"][content="dark"]) .scheme-toggle .label-dark { display: none; }
  :root:has(> head > meta[name="color-scheme"][content="light"]) .scheme-toggle .label-light { display: none; }
  :root:has(> head > meta[name="color-scheme"][content="light"]) .scheme-toggle .label-dark { display: inline-flex; }

  .tablist-wrap {
    position: relative;
    border-block-end: 1px solid var(--border);
  }

  .tablist {
    display: flex;
    gap: 0.15rem;
    overflow-x: auto;
    scroll-snap-type: inline proximity;
    padding-block: 0.25rem 0;
    scrollbar-width: thin;
  }

  .theme-tab {
    position: relative;
    flex: none;
    scroll-snap-align: start;
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.54rem 0.3rem;
    border: 1px solid transparent;
    border-radius: var(--r-sm) var(--r-sm) 0 0;
    background: transparent;
    color: var(--muted);
    font: inherit;
    font-size: var(--fs-xs);
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
  }

  .theme-tab:hover { color: var(--text); background: var(--surface-alt); }

  .theme-tab[aria-selected="true"] {
    color: var(--text);
    background: var(--surface);
    border-color: var(--border) var(--border) transparent;
  }

  .theme-tab[aria-selected="true"]::after {
    content: "";
    position: absolute;
    inset: auto 0 0;
    border-block-end: 3px solid var(--accent);
  }

  .tab-dots {
    display: inline-flex;
    gap: 2px;
  }

  .tab-dots span {
    inline-size: 7px;
    block-size: 7px;
    border-radius: var(--r-pill);
  }

  .panel-surface {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--r-lg);
    padding: clamp(1.1rem, 2.5vw, 1.75rem);
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1.5rem;
  }

  .panel-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem 1.5rem;
  }

  .panel-head h3 {
    margin: 0;
    font-size: var(--fs-2xl);
    letter-spacing: -0.02em;
  }

  .panel-head p {
    margin: 0.25rem 0 0;
    color: var(--muted);
  }

  .badge-role {
    display: inline-block;
    margin-block-end: 0.45rem;
    padding: 0.2rem 0.6rem;
    border-radius: var(--r-pill);
    background: var(--surface-alt);
    border: 1px solid var(--border);
    font-size: var(--fs-2xs);
    font-weight: 600;
    color: var(--accent);
  }

  .showcase-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
    gap: 1.25rem;
  }

  .stage-card {
    border-radius: var(--r-lg);
    border: 1px solid var(--border);
    padding: 1.25rem;
    display: grid;
    gap: 1rem;
  }

  .stage-light { background: ${pCfg.lightStageBg}; color: #0f172a; }
  .stage-dark { background: ${pCfg.darkStageBg}; color: #f8fafc; border-color: #232c42; }

  .stage-title {
    font-size: var(--fs-2xs);
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    opacity: 0.72;
  }

  .stage-title .locale-code {
    text-transform: none;
  }

  .stage-marks {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1.5rem;
    min-block-size: 168px;
  }

  .stage-scales {
    display: flex;
    align-items: flex-end;
    gap: 0.9rem;
    padding-inline: 0.25rem;
  }

  .scale-item {
    display: grid;
    justify-items: center;
    gap: 0.35rem;
    font-size: var(--fs-2xs);
    opacity: 0.75;
  }

  .lockup-frame {
    padding-block-start: 0.9rem;
    border-block-start: 1px solid rgba(148, 163, 184, 0.25);
  }

  .lockup-frame img {
    inline-size: min(100%, ${wmDisplayW}px);
    block-size: auto;
    aspect-ratio: ${wmMetrics.width} / ${wmMetrics.height};
  }

  .stacked-frame {
    display: grid;
    place-items: center;
    padding-block: 0.35rem;
  }

  .stacked-frame img {
    inline-size: min(100%, 340px);
    block-size: auto;
    aspect-ratio: 1 / 1;
  }

  .banner-card {
    border-radius: var(--r-lg);
    overflow: clip;
    border: 1px solid var(--border);
    background: #0d111a;
  }

  .banner-card img {
    inline-size: 100%;
    block-size: auto;
    aspect-ratio: ${sw} / ${sh};
    object-fit: cover;
  }

  .reddit-grid {
    display: grid;
    gap: 0.75rem;
  }

  .reddit-banner-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
    padding: 0.45rem 0.85rem;
    font-size: var(--fs-2xs);
    color: var(--muted);
    background: var(--surface-alt);
    border-block-end: 1px solid var(--border);
  }

  .reddit-banner-card img {
    aspect-ratio: auto;
  }

  .spec-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 1rem;
  }

  .swatch-card {
    display: flex;
    align-items: center;
    gap: 0.85rem;
    padding: 0.85rem;
    border-radius: var(--r-md);
    border: 1px solid var(--border);
    background: var(--surface-alt);
  }

  .swatch-chip {
    inline-size: 46px;
    block-size: 46px;
    border-radius: var(--r-sm);
    flex: none;
    border: 1px solid rgba(255, 255, 255, 0.16);
    forced-color-adjust: none;
  }

  .swatch-info { min-inline-size: 0; flex: 1; }
  .swatch-info strong { display: block; font-size: var(--fs-sm); }
  .swatch-info code { font-size: var(--fs-xs); color: var(--muted); }

  .dl-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 0.9rem;
  }

  .dl-box {
    padding: 1rem;
    border-radius: var(--r-md);
    border: 1px solid var(--border);
    background: var(--surface-alt);
    display: grid;
    gap: 0.65rem;
    align-content: start;
  }

  .dl-box h4 {
    margin: 0;
    font-size: var(--fs-md);
  }

  .dl-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .dl-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.25rem 0.55rem;
    border-radius: var(--r-sm);
    background: transparent;
    border: 1px solid var(--border);
    color: var(--muted);
    text-decoration: none;
    font-size: var(--fs-2xs);
    font-weight: 600;
    transition: color 0.15s, border-color 0.15s;
  }

  /* Download glyph drawn with a mask so it always follows the chip's text color. */
  .dl-chip::before {
    content: "";
    flex: none;
    inline-size: 0.9em;
    block-size: 0.9em;
    background: currentColor;
    mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23000' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M8 2.5v7.5M4.75 6.75 8 10l3.25-3.25M3 13.5h10'/%3E%3C/svg%3E") center / contain no-repeat;
  }

  .dl-chip:hover { border-color: var(--accent); color: var(--accent); }

  /* Updater window backgrounds */
  .updater-section {
    display: grid;
    gap: 1rem;
  }

  .updater-section h4 { margin: 0; font-size: var(--fs-md); }

  .updater-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 160px), 1fr));
    gap: 1rem;
  }

  .updater-card {
    display: grid;
    gap: 0.5rem;
    color: var(--muted);
    text-decoration: none;
    font-size: var(--fs-2xs);
    font-weight: 600;
  }

  .updater-card img {
    inline-size: 100%;
    block-size: auto;
    aspect-ratio: 1;
    border-radius: var(--r-lg);
    border: 1px solid var(--border);
  }

  .updater-card:hover { color: var(--accent); }

  /* Localized Store Badges */
  .badges-section {
    display: grid;
    gap: 1rem;
  }

  .badges-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem 1rem;
  }

  .badges-head h4 { margin: 0; font-size: var(--fs-md); }

  .locale-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .locale-pill {
    padding: 0.36rem 0.72rem;
    border-radius: var(--r-pill);
    border: 1px solid var(--border);
    background: var(--surface-alt);
    color: var(--muted);
    font: inherit;
    font-size: var(--fs-xs);
    font-weight: 600;
    cursor: pointer;
  }

  .locale-pill[aria-pressed="true"] {
    background: var(--accent);
    color: var(--accent-fg);
    border-color: var(--accent);
  }

  .badge-stages {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
    gap: 1rem;
  }

  .badge-stage {
    border-radius: var(--r-lg);
    border: 1px solid var(--border);
    padding: 1rem;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr));
    align-content: start;
    gap: 1.1rem 1rem;
  }

  .badge-stage .stage-title { grid-column: 1 / -1; }

  .badge-item {
    display: grid;
    gap: 0.5rem;
    justify-items: start;
  }

  .badge-item img {
    inline-size: 100%;
    max-inline-size: 260px;
    block-size: auto;
  }

  /* Stage backgrounds stay fixed in both color schemes, so their chips use fixed colors too. */
  .badge-stage-dark .dl-chip { border-color: #2b3754; color: #cbd5e1; }
  .badge-stage-dark .dl-chip:hover { border-color: #60a5fa; color: #60a5fa; }
  .badge-stage-light .dl-chip { border-color: #cbd5e1; color: #334155; }
  .badge-stage-light .dl-chip:hover { border-color: #2563eb; color: #2563eb; }

  .token-block {
    display: grid;
    gap: 0.65rem;
  }

  .token-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  .copy {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
  }

  .tip {
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--success);
    opacity: 0;
    transition: opacity 0.15s;
  }

  .copy-button[data-copied] + .tip { opacity: 1; }
  .copy-button[data-failed] + .tip { opacity: 1; color: var(--danger); }

  pre.code-box {
    margin: 0;
    padding: 0.9rem 1rem;
    border-radius: var(--r-md);
    border: 1px solid var(--border);
    background: var(--surface-alt);
    font-size: var(--fs-xs);
    overflow-x: auto;
    color: var(--text);
  }

  .section-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: 0.5rem 1rem;
    margin-block-end: 0.9rem;
  }

  .section-head h2 { margin: 0; font-size: var(--fs-xl); letter-spacing: -0.02em; }
  .section-head p { margin: 0; color: var(--muted); font-size: var(--fs-sm); }

  .overview-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
    gap: 1rem;
  }

  .overview-card {
    text-align: start;
    padding: 1rem;
    border-radius: var(--r-lg);
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font: inherit;
    cursor: pointer;
    display: grid;
    gap: 0.85rem;
    transition: border-color 0.15s;
  }

  .overview-card:hover { border-color: var(--accent); }
  .overview-card[data-active="true"] { border-color: var(--accent); border-width: 2px; }

  .overview-stage {
    display: flex;
    align-items: center;
    justify-content: space-evenly;
    padding: 0.9rem;
    border-radius: var(--r-sm);
    background: var(--surface-alt);
  }

  .overview-meta strong { display: block; font-size: var(--fs-md); }
  .overview-meta span { display: block; font-size: var(--fs-xs); color: var(--muted); margin-block: 0.15rem 0.5rem; }

  .swatch-bar {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 4px;
    block-size: 8px;
  }
  .swatch-bar i { display: block; border-radius: var(--r-xs); }

  .shared-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 1rem;
  }

  .shared-card {
    padding: 1.1rem;
    border-radius: var(--r-lg);
    border: 1px solid var(--border);
    background: var(--surface);
    display: grid;
    gap: 0.75rem;
    justify-items: center;
    text-align: center;
  }

  .shared-preview {
    inline-size: 100%;
    min-block-size: 136px;
    padding: 1.25rem;
    border-radius: var(--r-sm);
    display: grid;
    place-items: center;
  }

  .tray-menu-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 245px), 1fr));
    gap: 0.9rem;
  }

  .tray-menu-card {
    padding: 0.9rem;
    border-radius: var(--r-lg);
    border: 1px solid var(--border);
    background: var(--surface);
    display: grid;
    gap: 0.65rem;
    justify-items: center;
    text-align: center;
  }

  .tray-dual-preview {
    inline-size: 100%;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.5rem;
  }

  .tray-half {
    border-radius: var(--r-sm);
    padding: 0.7rem 0.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.55rem;
  }

  .tray-half-light {
    background: #f8f8f8;
    border: 1px solid #e2e8f0;
  }

  .tray-half-dark {
    background: #323232;
    border: 1px solid #475569;
  }

  .tray-card-meta {
    display: grid;
    gap: 0.18rem;
  }

  .tray-card-meta strong { font-size: var(--fs-sm); }
  .tray-card-meta span { font-size: var(--fs-2xs); color: var(--muted); }
  .tray-card-meta code { font-size: var(--fs-2xs); }

  .theme-tab[data-discord-cat] {
    padding-inline: 0.95rem;
    font-size: var(--fs-sm);
  }

  /* 2 / 3 / 4 / 6 columns all divide the 36 cards of a Discord category evenly. */
  .critter-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.85rem;
  }
  @media (min-width: 560px) { .critter-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
  @media (min-width: 800px) { .critter-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
  @media (min-width: 1100px) { .critter-grid { grid-template-columns: repeat(6, minmax(0, 1fr)); } }

  .critter-card {
    padding: 0.85rem;
    border-radius: var(--r-lg);
    border: 1px solid var(--border);
    background: var(--surface);
    display: grid;
    gap: 0.45rem;
    justify-items: center;
    text-align: center;
  }

  .critter-preview {
    inline-size: 100%;
    aspect-ratio: 1;
    border-radius: var(--r-sm);
    background: #2b2d31;
    display: grid;
    place-items: center;
    padding: 0.65rem;
  }

  .critter-preview img { inline-size: min(78%, 136px); block-size: auto; }
  .critter-card strong { font-size: var(--fs-sm); }
  .critter-card code { font-size: var(--fs-2xs); color: var(--muted); }

  .portal-footer {
    margin-block-start: 0.5rem;
    padding-block-start: 1.25rem;
    border-block-start: 1px solid var(--border);
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem 1.25rem;
    font-size: var(--fs-xs);
    color: var(--muted);
  }

  .portal-footer a {
    color: var(--accent);
    text-decoration: none;
    font-weight: 600;
  }

  .portal-footer a:hover { text-decoration: underline; }
  .footer-links { display: inline-flex; flex-wrap: wrap; gap: 0.5rem 1.25rem; }

  .scheme-toggle :is(.label-light, .label-dark) { align-items: center; gap: 0.45rem; }

  .skip-link {
    position: absolute;
    inset-inline-start: 1rem;
    inset-block-start: -4rem;
    z-index: 100;
    padding: 0.55rem 0.9rem;
    border-radius: var(--r-sm);
    background: var(--accent);
    color: var(--accent-fg);
    font-weight: 700;
    text-decoration: none;
  }
  .skip-link:focus { inset-block-start: 1rem; }

  main {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 2rem;
    min-inline-size: 0;
  }
  main:focus { outline: none; }

  .site-nav a:focus-visible, .site-brand:focus-visible, .dl-chip:focus-visible, .locale-pill:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  /* Fades the edge of a horizontal strip that still hides content (flags set by script). */
  [data-scroll-fade] {
    --fade-start: 0px;
    --fade-end: 0px;
    mask-image: linear-gradient(to right, transparent, #000 var(--fade-start), #000 calc(100% - var(--fade-end)), transparent);
  }
  [data-scroll-fade][data-fade-start] { --fade-start: 1.75rem; }
  [data-scroll-fade][data-fade-end] { --fade-end: 1.75rem; }

  .tablist-wrap--sticky {
    position: sticky;
    inset-block-start: 0;
    z-index: 20;
    background: var(--bg);
  }

  .tab-dots span, .swatch-bar i { box-shadow: inset 0 0 0 1px var(--dot-ring); }

  .dl-links--quiet { justify-content: center; }
  :is(.tray-menu-card, .critter-card):is(:hover, :focus-within) .dl-links--quiet .dl-chip { color: var(--text); }
  .dl-links--quiet .dl-chip:hover { color: var(--accent); }

  /* Usage guidelines */
  .usage-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
    gap: 1rem;
  }

  .usage-card {
    margin: 0;
    padding: 1rem;
    border-radius: var(--r-lg);
    border: 1px solid var(--border);
    background: var(--surface);
    display: grid;
    grid-template-rows: auto 1fr;
    gap: 0.9rem;
  }

  .usage-card figcaption {
    display: grid;
    gap: 0.2rem;
    align-content: start;
    font-size: var(--fs-sm);
    color: var(--muted);
  }

  .usage-card figcaption strong { color: var(--text); font-size: var(--fs-md); }

  /* Zero-specificity default, so .stage-light and .busy-bg backgrounds always win. */
  :where(.usage-stage, .dont-stage) { background: var(--surface-alt); }

  .usage-stage {
    min-block-size: 210px;
    padding: 1.25rem;
    border-radius: var(--r-sm);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 2rem;
  }

  .cs-zone {
    position: relative;
    outline: 1.5px dashed var(--accent);
    border-radius: var(--r-xs);
  }

  .cs-zone img { inline-size: 150px; block-size: 150px; }

  .cs-x {
    position: absolute;
    color: var(--accent);
    font: 600 var(--fs-2xs) / 1 var(--font-mono);
  }

  .cs-x--top { inset-block-start: 7px; inset-inline-start: 50%; translate: -50% 0; }
  .cs-x--left { inset-inline-start: 8px; inset-block-start: 50%; translate: 0 -50%; }

  .usage-minsize { align-items: flex-end; align-content: center; }

  .min-item {
    display: grid;
    justify-items: center;
    gap: 0.6rem;
    font: 600 var(--fs-2xs) / 1 var(--font-mono);
    color: #475569;
  }

  .usage-bg {
    padding: 0;
    gap: 0;
    overflow: clip;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    align-items: stretch;
  }

  .usage-bg > div { display: grid; place-items: center; }
  .usage-bg img { inline-size: 64px; block-size: 64px; }

  /* A colorful, photo-like backdrop built from the selected theme's arm colors. */
  .busy-bg {
    background:
      radial-gradient(circle at 20% 25%, var(--a1), transparent 55%),
      radial-gradient(circle at 85% 35%, var(--a2), transparent 50%),
      radial-gradient(circle at 45% 95%, var(--a3), transparent 60%),
      #1e1b2e;
  }

  .dont-title {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin: 1.75rem 0 0.85rem;
    font-size: var(--fs-md);
  }

  .dont-icon {
    display: inline-grid;
    place-items: center;
    inline-size: 22px;
    block-size: 22px;
    border-radius: var(--r-pill);
    background: var(--danger);
    color: var(--bg);
  }

  .dont-grid {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 180px), 1fr));
    gap: 1rem;
  }

  .dont-grid li {
    display: grid;
    gap: 0.5rem;
    font-size: var(--fs-xs);
    color: var(--muted);
  }

  .dont-stage {
    position: relative;
    aspect-ratio: 4 / 3;
    border-radius: var(--r-md);
    border: 1px solid var(--border);
    display: grid;
    place-items: center;
    overflow: clip;
  }

  .dont-stage::after {
    content: "";
    position: absolute;
    inset: auto 0 0;
    border-block-end: 3px solid var(--danger);
  }

  .dont-stage img { inline-size: 42%; block-size: auto; }
  .dont-stretch img { transform: scaleX(1.5); }
  .dont-rotate img { transform: rotate(-30deg); }
  .dont-recolor img { filter: hue-rotate(160deg) saturate(1.3); }
  .dont-effects img { filter: drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 1.5px #fff) drop-shadow(6px 8px 6px rgb(0 0 0 / 0.6)); }
  .dont-opacity img { opacity: 0.35; }

  @media (max-width: 900px) {
    .site-bar {
      grid-template-columns: minmax(0, 1fr) auto;
      grid-template-areas: "brand actions" "nav nav";
    }

    .hero { grid-template-columns: minmax(0, 1fr); }
    .hero-art { order: -1; max-inline-size: 220px; }
  }

  @media (max-width: 640px) {
    .hero-art { max-inline-size: 128px; }
    .hero-lead { font-size: var(--fs-md); }
    .hero-actions .btn { flex: 1 1 auto; }
    .hero-stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; }
    .usage-stage { min-block-size: 150px; }
    .overview-card { grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 0.85rem; padding: 0.7rem; }
    .overview-stage { padding: 0.5rem; }
    .overview-stage img:first-child { inline-size: 56px; block-size: 56px; }
    .overview-stage img + img { display: none; }
    .shared-grid, .tray-menu-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .tray-menu-card { padding: 0.7rem; }
    .tray-half img + img { display: none; }
    .dont-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { transition-duration: 0.01ms !important; }
  }

  @media (forced-colors: active) {
    .theme-tab[aria-selected="true"]::after { border-block-end-color: Highlight; }
    .locale-pill[aria-pressed="true"] { outline: 2px solid Highlight; outline-offset: 1px; }
    .dl-chip::before { forced-color-adjust: none; background: LinkText; }
  }
</style>
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
<div class="shell">
  <header class="site-bar">
    <a class="site-brand" href="#top">
      <img id="hdr-emblem" src="${markSrc}" alt="" width="28" height="28">
      <span>${escapeHtml(meta.brandName)} <span class="site-brand-sub">Brand Kit</span></span>
    </a>
    <nav class="site-nav" aria-label="Page sections" data-scroll-fade>${sectionNavLinks}</nav>
    <div class="site-actions">
      <a class="btn btn-icon btn-ghost" href="${repoUrl}" aria-label="GitHub repository" title="GitHub repository">${githubIcon}</a>
      <button type="button" class="btn btn-icon btn-ghost scheme-toggle" id="scheme-toggle">
        <span class="label-light"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg><span class="sr-only">Light Mode</span></span>
        <span class="label-dark"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg><span class="sr-only">Dark Mode</span></span>
      </button>
    </div>
  </header>

  <section class="hero" id="top" aria-labelledby="hero-title">
    <div class="hero-copy">
      <h1 class="hero-title" id="hero-title">${titleHtml}</h1>
      <p class="hero-lead">${escapeHtml(pCfg.subtitle)}</p>
      <div class="hero-actions">
        <a class="btn btn-primary btn-lg" href="${kitZipHref}" download>${downloadIcon}Download Kit <span class="btn-meta">v${escapeHtml(meta.version)} · ZIP</span></a>
        <a class="btn btn-lg" href="#explorer">Explore Themes</a>
        <a class="btn btn-lg btn-ghost" href="tokens.json" download="sucrose-brand-tokens.json">tokens.json</a>
      </div>
      <ul class="hero-stats" aria-label="Kit contents">${heroStats}</ul>
    </div>
    <div class="hero-art" id="hero-art" style="--glow:${defaultTheme.core}" aria-hidden="true">
      <img data-theme-mark src="${markSrc}" alt="" width="256" height="256" fetchpriority="high">
    </div>
  </section>

  <main id="main" tabindex="-1">
  <section id="explorer" aria-labelledby="explorer-title">
    <div class="section-head">
      <div>
        <h2 id="explorer-title">Theme Explorer</h2>
        <p>Pick a theme to preview its marks, lockups, banners, store badges, updater and installer backgrounds, and platform files</p>
      </div>
    </div>
    <div class="tablist-wrap tablist-wrap--sticky">
      <div class="tablist" focusgroup="tablist nomemory" role="tablist" aria-label="9 Brand Color Themes" data-scroll-fade>
        ${tabButtons}
      </div>
    </div>

    <div class="panel-surface" id="active-panel" role="tabpanel" aria-labelledby="tab-${defaultSlug}" tabindex="0">
      <div class="panel-head">
        <div>
          <span class="badge-role" id="p-role"></span>
          <h3 id="p-title"></h3>
          <p id="p-desc"></p>
        </div>
        <div class="controls">
          <span class="copy">
            <button type="button" class="copy-button" command="--copy" commandfor="css-tokens-code" aria-label="Copy CSS color variables">Copy CSS Tokens</button>
            <span class="tip" role="status"></span>
          </span>
          <span class="copy">
            <button type="button" class="copy-button" command="--copy" commandfor="svg-mark-code" aria-label="Copy mark SVG source">Copy Mark SVG</button>
            <span class="tip" role="status"></span>
          </span>
        </div>
      </div>

      <div class="showcase-grid">
        <div class="stage-card stage-light">
          <div class="stage-title">Light Surface · Primary Mark &amp; Lockup</div>
          <div class="stage-marks">
            <img id="p-mark-light" alt="Light background mark" width="156" height="156">
            <div class="stage-scales">
              <div class="scale-item"><img id="p-fav-48" alt="48px" width="48" height="48"><span>48px</span></div>
              <div class="scale-item"><img id="p-fav-32" alt="32px" width="32" height="32"><span>32px</span></div>
              <div class="scale-item"><img id="p-fav-24" alt="24px" width="24" height="24"><span>24px</span></div>
              <div class="scale-item"><img id="p-fav-16" alt="16px" width="16" height="16"><span>16px</span></div>
            </div>
          </div>
          <div class="lockup-frame">
            <img id="p-wordmark-light" alt="Light wordmark" width="${wmDisplayW}" height="${wmDisplayH}">
          </div>
        </div>

        <div class="stage-card stage-dark">
          <div class="stage-title">Dark Surface · App Icon &amp; Lockup</div>
          <div class="stage-marks">
            <img id="p-app-icon" alt="Squircle app icon" width="148" height="148">
            <img id="p-mark-dark" alt="Dark background mark" width="144" height="144">
          </div>
          <div class="lockup-frame">
            <img id="p-wordmark-dark" alt="Dark wordmark" width="${wmDisplayW}" height="${wmDisplayH}">
          </div>
        </div>
      </div>

      <div class="showcase-grid">
        <div class="stage-card stage-light">
          <div class="stage-title">Light Surface · Stacked Lockup (1:1)</div>
          <div class="stacked-frame">
            <img id="p-wordmark-stacked-light" alt="Light stacked wordmark" width="340" height="340" loading="lazy">
          </div>
        </div>

        <div class="stage-card stage-dark">
          <div class="stage-title">Dark Surface · Stacked Lockup (1:1)</div>
          <div class="stacked-frame">
            <img id="p-wordmark-stacked-dark" alt="Dark stacked wordmark" width="340" height="340" loading="lazy">
          </div>
        </div>
      </div>

      <div class="banner-card">
        <img id="p-banner" alt="GitHub social preview banner" width="${sw}" height="${sh}">
      </div>

      <div class="reddit-grid">
        <div class="banner-card reddit-banner-card">
          <div class="reddit-banner-head">
            <span>Reddit Desktop Banner</span>
            <code>${redditDesktopSizes.map(([w, h]) => `${w}×${h}`).join(' / ')}</code>
          </div>
          <img id="p-banner-reddit-desktop" alt="Reddit desktop banner" width="${rdw}" height="${rdh}">
        </div>
        <div class="banner-card reddit-banner-card">
          <div class="reddit-banner-head">
            <span>Reddit Mobile Banner</span>
            <code>${redditMobileSizes.map(([w, h]) => `${w}×${h}`).join(' / ')}</code>
          </div>
          <img id="p-banner-reddit-mobile" alt="Reddit mobile banner" width="${rmw}" height="${rmh}">
        </div>
      </div>

      <div class="spec-row" id="p-swatches"></div>

      <div class="dl-grid" id="p-downloads"></div>

      <div class="badges-section">
        <div class="badges-head">
          <h4>Localized Store Badges (Dark &amp; Light)</h4>
          <div class="locale-pills" id="badge-locales" role="group" aria-label="Badge locales"></div>
        </div>
        <div class="badge-stages" id="p-badges"></div>
      </div>
${
        rendering.updater.enabled
          ? `
      <div class="updater-section">
        <h4>Updater Window Backgrounds</h4>
        <div class="updater-grid" id="p-updater"></div>
      </div>
`
          : ''
      }${
        rendering.installer.enabled
          ? `
      <div class="updater-section">
        <h4>Installer Window Backgrounds</h4>
        <div class="updater-grid" id="p-installer"></div>
      </div>
`
          : ''
      }
      <div class="token-block">
        <div class="token-bar">
          <strong>Selected Theme CSS Variables</strong>
        </div>
        <pre class="code-box"><code id="css-tokens-code"></code></pre>
        <pre class="code-box" hidden><code id="svg-mark-code"></code></pre>
      </div>
    </div>
  </section>

  <section id="all-themes" aria-labelledby="all-themes-title">
    <div class="section-head">
      <div>
        <h2 id="all-themes-title">All ${themes.length} Color Themes</h2>
        <p>Select any card to inspect its icons, lockups, banners, and platform containers</p>
      </div>
      <div class="controls">
        <a class="btn" href="overview-9-themes.svg" download="sucrose-overview-9-themes.svg">Overview SVG</a>
        <a class="btn" href="overview-9-themes.png" download="sucrose-overview-9-themes.png">Overview PNG</a>
      </div>
    </div>
    <div class="overview-grid">
      ${quickGridCards}
    </div>
  </section>
${usageHtml}

  <section id="shared" aria-labelledby="shared-title">
    <div class="section-head">
      <div>
        <h2 id="shared-title">Shared Monochrome, Repo Banner &amp; Tray Assets</h2>
        <p>Color-neutral templates${rendering.repoBanner.enabled ? ', repository social card,' : ''} and paused indicators — <code>shared/</code></p>
      </div>${
        rendering.repoBanner.enabled
          ? `
      <div class="controls">
        <a class="btn" href="shared/banners/github-social-preview.svg" download="sucrose-brand-social-preview.svg">Repo Banner SVG</a>
        <a class="btn" href="shared/banners/github-social-preview.png" download="sucrose-brand-social-preview.png">Repo Banner PNG</a>
      </div>`
          : ''
      }
    </div>${
      rendering.repoBanner.enabled
        ? `
    <div class="banner-card" style="margin-block-end: 1.25rem;">
      <img src="shared/banners/github-social-preview.png" alt="${escapeHtml(rendering.repoBanner.repository)} GitHub Social Preview" width="${rendering.repoBanner.size[0]}" height="${rendering.repoBanner.size[1]}" loading="lazy">
    </div>`
        : ''
    }
    <div class="shared-grid">
      <div class="shared-card">
        <div class="shared-preview stage-light">
          <img src="shared/svg/mark-mono-dark.svg" alt="Monochrome dark mark" width="96" height="96">
        </div>
        <strong>Monochrome Dark (${rendering.mark.monoDarkColor})</strong>
        <div class="dl-links">
          <a class="dl-chip" href="shared/svg/mark-mono-dark.svg" download>SVG</a>
          <a class="dl-chip" href="shared/png/mark-mono-dark-1024.png" download>1024 PNG</a>
        </div>
      </div>
      <div class="shared-card">
        <div class="shared-preview stage-dark">
          <img src="shared/svg/mark-mono-light.svg" alt="Monochrome white mark" width="96" height="96">
        </div>
        <strong>Monochrome Light (${rendering.mark.monoLightColor})</strong>
        <div class="dl-links">
          <a class="dl-chip" href="shared/svg/mark-mono-light.svg" download>SVG</a>
          <a class="dl-chip" href="shared/png/mark-mono-light-1024.png" download>1024 PNG</a>
        </div>
      </div>
      <div class="shared-card">
        <div class="shared-preview stage-light">
          <img src="shared/svg/mark-mono-paused.svg" alt="Paused tray icon" width="96" height="96">
        </div>
        <strong>Paused State (Tray)</strong>
        <div class="dl-links">
          <a class="dl-chip" href="shared/tray/TrayIconGray.ico" download>TrayIconGray.ico</a>
          <a class="dl-chip" href="shared/svg/mark-mono-paused.svg" download>SVG</a>
        </div>
      </div>
      <div class="shared-card">
        <div class="shared-preview stage-light">
          <img src="shared/tray/TrayIconTemplate@2x.png" alt="macOS menu bar template" width="64" height="64">
        </div>
        <strong>macOS Menu Bar Template</strong>
        <div class="dl-links">
          <a class="dl-chip" href="shared/tray/TrayIconTemplate.png" download>@1x (32px)</a>
          <a class="dl-chip" href="shared/tray/TrayIconTemplate@2x.png" download>@2x (64px)</a>
        </div>
      </div>
    </div>
  </section>

  ${trayMenuHtml}

  ${socialHtml}

  ${discordHtml}
  </main>

  <footer class="portal-footer">
    <span>© 2023–2026 Taiizor · <strong>Sucrose Wallpaper Engine</strong> Brand Assets — All Rights Reserved. No redistribution, derivative branding, or AI training permitted.</span>
    <span class="footer-links">
      <a href="LICENSE">Brand License (All Rights Reserved)</a>
      <a href="${repoUrl}">GitHub</a>
      <span>v${escapeHtml(meta.version)}</span>
    </span>
  </footer>
</div>

<script type="application/json" id="brand-payload">${safeJson(payload)}</script>
<script>
const DATA = JSON.parse(document.getElementById('brand-payload').textContent);
const tabs = [...document.querySelectorAll('[data-theme-slug]')];
const discordTabs = [...document.querySelectorAll('[data-discord-cat]')];
const quickCards = [...document.querySelectorAll('[data-jump-theme]')];
const panel = document.getElementById('active-panel');
let activeSlug = DATA.portalConfig.defaultSlug;
let activeLocale = DATA.portalConfig.badgeLocales[0]?.code || 'en-GB';
let activeDiscordCat = DATA.discordCategories[0]?.id || 'animals';
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const scrollBehavior = () => (reduceMotion.matches ? 'auto' : 'smooth');
const themeFromUrl = new URLSearchParams(location.search).get('theme');
if (DATA.themes.some(t => t.slug === themeFromUrl)) activeSlug = themeFromUrl;

// Mirrors the selected theme into ?theme= so the current view can be shared as a link.
function syncThemeUrl(slug) {
  try {
    const url = new URL(location.href);
    if (slug === DATA.portalConfig.defaultSlug) url.searchParams.delete('theme');
    else url.searchParams.set('theme', slug);
    history.replaceState(null, '', url);
  } catch {}
}

// Centers a tab inside its horizontal strip without scrolling the page.
function revealTab(tab, behavior) {
  const list = tab.closest('.tablist');
  if (!list) return;
  const listRect = list.getBoundingClientRect();
  const tabRect = tab.getBoundingClientRect();
  const left = list.scrollLeft + (tabRect.left - listRect.left) - (list.clientWidth - tabRect.width) / 2;
  list.scrollTo({ left, behavior: behavior || scrollBehavior() });
}

// Flags which edges of a horizontal strip hide content, for the CSS edge fade.
function updateScrollFade(el) {
  el.toggleAttribute('data-fade-start', el.scrollLeft > 1);
  el.toggleAttribute('data-fade-end', el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
}
const fadeEls = [...document.querySelectorAll('[data-scroll-fade]')];
for (const el of fadeEls) el.addEventListener('scroll', () => updateScrollFade(el), { passive: true });
addEventListener('resize', () => fadeEls.forEach(updateScrollFade));

function renderDiscordCategory(catId) {
  const cat = DATA.discordCategories.find(c => c.id === catId) || DATA.discordCategories[0];
  if (!cat) return;
  activeDiscordCat = cat.id;

  const gridEl = document.getElementById('discord-critter-grid');
  const panelEl = document.getElementById('discord-panel');
  const subPathEl = document.getElementById('discord-subpath');
  const sheetDlEl = document.getElementById('discord-sheet-dl');
  if (panelEl) panelEl.setAttribute('aria-labelledby', 'dtab-' + cat.id);
  if (subPathEl) subPathEl.textContent = cat.subPath + '/';
  if (sheetDlEl) {
    sheetDlEl.href = cat.subPath + '/contact-sheet.png';
    sheetDlEl.download = cat.dlName;
  }

  if (gridEl) {
    gridEl.replaceChildren(...cat.items.map(c => {
      const card = document.createElement('div');
      card.className = 'critter-card';

      const prev = document.createElement('div');
      prev.className = 'critter-preview';
      const img = document.createElement('img');
      img.src = cat.subPath + '/svg/' + c.id + '.svg';
      img.alt = c.label;
      img.width = 136;
      img.height = 136;
      img.loading = 'lazy';
      prev.append(img);

      const title = document.createElement('strong');
      title.textContent = c.label;
      const code = document.createElement('code');
      code.textContent = c.id + '.png';

      const links = document.createElement('div');
      links.className = 'dl-links dl-links--quiet';
      const aSvg = document.createElement('a');
      aSvg.className = 'dl-chip';
      aSvg.href = cat.subPath + '/svg/' + c.id + '.svg';
      aSvg.download = '';
      aSvg.textContent = 'SVG';

      const aPng = document.createElement('a');
      aPng.className = 'dl-chip';
      aPng.href = cat.subPath + '/png/' + c.id + '.png';
      aPng.download = '';
      aPng.textContent = '512 PNG';

      links.append(aSvg, aPng);
      card.append(prev, title, code, links);
      return card;
    }));
  }

  for (const tab of discordTabs) {
    const isSel = tab.dataset.discordCat === cat.id;
    tab.setAttribute('aria-selected', String(isSel));
    tab.toggleAttribute('focusgroupstart', isSel);
  }
}

function renderBadges(slug, localeCode) {
  const cfg = DATA.portalConfig;
  const locObj = cfg.badgeLocales.find(l => l.code === localeCode) || cfg.badgeLocales[0];
  if (!locObj) return;
  activeLocale = locObj.code;

  const pillsEl = document.getElementById('badge-locales');
  pillsEl.replaceChildren(...cfg.badgeLocales.map(l => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'locale-pill';
    btn.setAttribute('aria-pressed', String(l.code === activeLocale));
    btn.textContent = l.code + ' · ' + l.label;
    btn.addEventListener('click', () => renderBadges(activeSlug, l.code));
    return btn;
  }));

  const stagesEl = document.getElementById('p-badges');
  const modes = cfg.badgeModes || ['dark', 'light'];
  stagesEl.replaceChildren(...modes.map(mode => {
    const stage = document.createElement('div');
    stage.className = 'badge-stage ' + (mode === 'dark' ? 'stage-dark badge-stage-dark' : 'stage-light badge-stage-light');
    const stTitle = document.createElement('div');
    stTitle.className = 'stage-title';
    const locSpan = document.createElement('span');
    locSpan.className = 'locale-code';
    locSpan.textContent = locObj.code;
    stTitle.append((mode === 'dark' ? 'Dark Mode' : 'Light Mode') + ' · ', locSpan);
    stage.append(stTitle);

    for (const pid of locObj.providers) {
      const stem = pid + '-' + locObj.code + '-' + mode;
      const svgPath = 'brands/' + slug + '/badges/svg/' + stem + '.svg';
      const pngPath = 'brands/' + slug + '/badges/png/' + stem + '.png';

      const item = document.createElement('div');
      item.className = 'badge-item';
      const img = document.createElement('img');
      img.src = svgPath;
      img.alt = pid + ' badge (' + locObj.code + ', ' + mode + ')';
      img.width = 260;

      const row = document.createElement('div');
      row.className = 'dl-links';
      // Short format labels keep the stage calm; the full file name stays in the tooltip and accessible name.
      for (const [label, path, ext] of [['SVG', svgPath, '.svg'], ['PNG', pngPath, '.png']]) {
        const a = document.createElement('a');
        a.className = 'dl-chip';
        a.href = path;
        a.download = '';
        a.textContent = label;
        a.title = stem + ext;
        a.setAttribute('aria-label', 'Download ' + stem + ext);
        row.append(a);
      }
      item.append(img, row);
      stage.append(item);
    }
    return stage;
  }));
}

function renderTheme(slug) {
  const theme = DATA.themes.find(t => t.slug === slug);
  if (!theme) return;
  activeSlug = slug;

  const base = 'brands/' + theme.slug;
  document.getElementById('fav-svg').href = base + '/svg/favicon.svg';
  document.getElementById('fav-48').href = base + '/png/mark/mark-48.png';
  document.getElementById('fav-32').href = base + '/png/mark/mark-32.png';
  document.getElementById('fav-16').href = base + '/png/mark/mark-16.png';
  document.getElementById('fav-apple').href = base + '/png/app-icon/app-icon-256.png';
  document.getElementById('hdr-emblem').src = base + '/svg/mark.svg';
  for (const img of document.querySelectorAll('[data-theme-mark]')) img.src = base + '/svg/mark.svg';
  for (const img of document.querySelectorAll('[data-theme-wordmark]')) {
    img.src = base + '/svg/wordmark-horizontal-' + img.dataset.themeWordmark + '.svg';
  }
  document.getElementById('hero-art').style.setProperty('--glow', theme.core);
  const usageEl = document.getElementById('usage');
  theme.arms.forEach((arm, i) => usageEl.style.setProperty('--a' + (i + 1), arm[0]));
  // The default marker comes from meta.defaultTheme, so theme roles never have to name it.
  const isDefault = theme.slug === DATA.portalConfig.defaultSlug;
  document.getElementById('p-role').textContent = '0' + theme.index + ' · ' + theme.role + (isDefault ? ' · Default' : '');
  document.getElementById('p-title').textContent = theme.name;
  document.getElementById('p-desc').textContent = theme.description;
  panel.setAttribute('aria-labelledby', 'tab-' + theme.slug);

  document.getElementById('p-mark-light').src = base + '/svg/mark.svg';
  document.getElementById('p-mark-dark').src = base + '/svg/mark.svg';
  document.getElementById('p-app-icon').src = base + '/svg/app-icon.svg';
  document.getElementById('p-wordmark-light').src = base + '/svg/wordmark-horizontal-light.svg';
  document.getElementById('p-wordmark-dark').src = base + '/svg/wordmark-horizontal-dark.svg';
  document.getElementById('p-wordmark-stacked-light').src = base + '/svg/wordmark-stacked-light.svg';
  document.getElementById('p-wordmark-stacked-dark').src = base + '/svg/wordmark-stacked-dark.svg';
  document.getElementById('p-banner').src = base + '/svg/banner-social.svg';
  document.getElementById('p-banner-reddit-desktop').src = base + '/svg/banner-reddit-desktop.svg';
  document.getElementById('p-banner-reddit-mobile').src = base + '/svg/banner-reddit-mobile.svg';

  for (const px of [48, 32, 24, 16]) {
    document.getElementById('p-fav-' + px).src = base + '/png/mark/mark-' + px + '.png';
  }

  const swatches = [
    { label: 'Arm 1 (Top / Left)', val: theme.arms[0].join(' → '), bg: 'linear-gradient(135deg,' + theme.arms[0][0] + ',' + theme.arms[0][1] + ')' },
    { label: 'Arm 2 (Right)', val: theme.arms[1].join(' → '), bg: 'linear-gradient(135deg,' + theme.arms[1][0] + ',' + theme.arms[1][1] + ')' },
    { label: 'Arm 3 (Bottom)', val: theme.arms[2].join(' → '), bg: 'linear-gradient(135deg,' + theme.arms[2][0] + ',' + theme.arms[2][1] + ')' },
    { label: 'Tile Bg & Glow', val: theme.tileBg[0] + ' / ' + theme.core, bg: 'radial-gradient(circle at 50% 45%,' + theme.core + '55,' + theme.tileBg[1] + ')' },
  ];

  const swEl = document.getElementById('p-swatches');
  swEl.replaceChildren(...swatches.map(s => {
    const card = document.createElement('div');
    card.className = 'swatch-card';
    const chip = document.createElement('span');
    chip.className = 'swatch-chip';
    chip.style.background = s.bg;
    const info = document.createElement('div');
    info.className = 'swatch-info';
    const strong = document.createElement('strong');
    strong.textContent = s.label;
    const code = document.createElement('code');
    code.textContent = s.val;
    info.append(strong, code);
    card.append(chip, info);
    return card;
  }));

  const cfg = DATA.portalConfig;
  const downloads = [
    {
      title: 'Windows Platform',
      links: [
        { label: cfg.iconBase + '.ico', href: base + '/platforms/windows/' + cfg.iconBase + '.ico' },
        { label: cfg.iconBase + '-tile.ico', href: base + '/platforms/windows/' + cfg.iconBase + '-tile.ico' },
        { label: 'TrayIcon.ico', href: base + '/platforms/windows/TrayIcon.ico' },
      ],
    },
    {
      title: 'macOS & Linux',
      links: [
        { label: cfg.iconBase + '.icns', href: base + '/platforms/macos/' + cfg.iconBase + '.icns' },
        { label: 'hicolor 512px', href: base + '/platforms/linux/hicolor/512x512/apps/' + cfg.iconBase + '.png' },
        { label: 'hicolor scalable.svg', href: base + '/platforms/linux/hicolor/scalable/apps/' + cfg.iconBase + '.svg' },
      ],
    },
    {
      title: 'Vectors (SVG)',
      links: [
        { label: 'mark.svg', href: base + '/svg/mark.svg' },
        { label: 'app-icon.svg', href: base + '/svg/app-icon.svg' },
        { label: 'favicon.svg', href: base + '/svg/favicon.svg' },
        { label: 'wordmark-horizontal-light.svg', href: base + '/svg/wordmark-horizontal-light.svg' },
        { label: 'wordmark-horizontal-dark.svg', href: base + '/svg/wordmark-horizontal-dark.svg' },
        { label: 'wordmark-stacked-light.svg', href: base + '/svg/wordmark-stacked-light.svg' },
        { label: 'wordmark-stacked-dark.svg', href: base + '/svg/wordmark-stacked-dark.svg' },
        { label: 'banner-social.svg', href: base + '/svg/banner-social.svg' },
        { label: 'banner-hero.svg', href: base + '/svg/banner-hero.svg' },
        { label: 'banner-reddit-desktop.svg', href: base + '/svg/banner-reddit-desktop.svg' },
        { label: 'banner-reddit-mobile.svg', href: base + '/svg/banner-reddit-mobile.svg' },
        { label: 'preview-sheet.svg', href: base + '/preview-sheet.svg' },
      ],
    },
    {
      title: 'Banners & Tokens',
      links: [
        { label: 'preview-sheet.png', href: base + '/preview-sheet.png' },
        { label: cfg.bannerSocialName, href: base + '/png/banners/' + cfg.bannerSocialName },
        { label: cfg.bannerHeroName, href: base + '/png/banners/' + cfg.bannerHeroName },
        ...(cfg.redditDesktopNames || []).map(n => ({ label: n, href: base + '/png/banners/' + n })),
        ...(cfg.redditMobileNames || []).map(n => ({ label: n, href: base + '/png/banners/' + n })),
        { label: 'theme.json', href: base + '/theme.json' },
      ],
    },
    ...(cfg.updater
      ? [{
          title: 'Updater Backgrounds',
          links: cfg.updater.styles.map(s => {
            const name = 'background-' + s + '-' + Math.max(...cfg.updater.pngSizes) + '.png';
            return { label: name, href: base + '/updater/png/' + name };
          }),
        }]
      : []),
    ...(cfg.installer
      ? [{
          title: 'Installer Backgrounds',
          links: cfg.installer.scenes.map(sc => {
            const pw = Math.max(...sc.pngWidths);
            const name = 'background-' + sc.name + '-' + pw + 'x' + Math.round(pw * sc.size[1] / sc.size[0]) + '.png';
            return { label: name, href: base + '/installer/png/' + name };
          }),
        }]
      : []),
  ];

  const dlEl = document.getElementById('p-downloads');
  dlEl.replaceChildren(...downloads.map(group => {
    const box = document.createElement('div');
    box.className = 'dl-box';
    const h4 = document.createElement('h4');
    h4.textContent = group.title;
    const row = document.createElement('div');
    row.className = 'dl-links';
    for (const l of group.links) {
      const a = document.createElement('a');
      a.className = 'dl-chip';
      a.href = l.href;
      a.download = '';
      a.textContent = l.label;
      row.append(a);
    }
    box.append(h4, row);
    return box;
  }));

  const pfx = '--' + cfg.cssVarPrefix + '-';
  renderBadges(slug, activeLocale);
  const upEl = document.getElementById('p-updater');
  if (upEl && cfg.updater) {
    const thumb = Math.min(...cfg.updater.pngSizes);
    upEl.replaceChildren(...cfg.updater.styles.map(style => {
      const card = document.createElement('a');
      card.className = 'updater-card';
      card.href = base + '/updater/svg/background-' + style + '.svg';
      card.download = '';
      const img = document.createElement('img');
      img.src = base + '/updater/png/background-' + style + '-' + thumb + '.png';
      img.alt = 'Updater background: ' + style;
      img.width = thumb;
      img.height = thumb;
      img.loading = 'lazy';
      const label = document.createElement('span');
      label.textContent = 'background-' + style + '.svg';
      card.append(img, label);
      return card;
    }));
  }
  const inEl = document.getElementById('p-installer');
  if (inEl && cfg.installer) {
    inEl.replaceChildren(...cfg.installer.scenes.map(sc => {
      const pw = Math.min(...sc.pngWidths);
      const ph = Math.round(pw * sc.size[1] / sc.size[0]);
      const card = document.createElement('a');
      card.className = 'updater-card';
      card.href = base + '/installer/svg/background-' + sc.name + '.svg';
      card.download = '';
      const img = document.createElement('img');
      img.src = base + '/installer/png/background-' + sc.name + '-' + pw + 'x' + ph + '.png';
      img.alt = 'Installer background: ' + sc.name;
      img.width = pw;
      img.height = ph;
      img.style.aspectRatio = sc.size[0] + ' / ' + sc.size[1];
      img.loading = 'lazy';
      const label = document.createElement('span');
      label.textContent = 'background-' + sc.name + '.svg';
      card.append(img, label);
      return card;
    }));
  }
  document.getElementById('css-tokens-code').textContent =
    ':root { /* ' + DATA.meta.productName + ' — ' + theme.name + ' */\\n' +
    '  ' + pfx + 'arm-1-start: ' + theme.arms[0][0] + '; ' + pfx + 'arm-1-end: ' + theme.arms[0][1] + ';\\n' +
    '  ' + pfx + 'arm-2-start: ' + theme.arms[1][0] + '; ' + pfx + 'arm-2-end: ' + theme.arms[1][1] + ';\\n' +
    '  ' + pfx + 'arm-3-start: ' + theme.arms[2][0] + '; ' + pfx + 'arm-3-end: ' + theme.arms[2][1] + ';\\n' +
    '  ' + pfx + 'core: ' + theme.core + '; ' + pfx + 'accent: ' + theme.accent + ';\\n' +
    '  ' + pfx + 'tile-top: ' + theme.tileBg[0] + '; ' + pfx + 'tile-bottom: ' + theme.tileBg[1] + ';\\n' +
    '}';

  document.getElementById('svg-mark-code').textContent = DATA.svgs[theme.slug];

  for (const tab of tabs) {
    const isSel = tab.dataset.themeSlug === slug;
    tab.setAttribute('aria-selected', String(isSel));
    tab.toggleAttribute('focusgroupstart', isSel);
  }
  for (const card of quickCards) {
    card.dataset.active = String(card.dataset.jumpTheme === slug);
  }
}

function wireTablist(tabList, onActivate) {
  tabList.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      onActivate(tab);
      revealTab(tab);
    });
    tab.addEventListener('keydown', (e) => {
      let nextIdx = -1;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabList.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabList.length) % tabList.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabList.length - 1;
      if (nextIdx !== -1) {
        e.preventDefault();
        tabList[nextIdx].focus();
        onActivate(tabList[nextIdx]);
        revealTab(tabList[nextIdx]);
      }
    });
  });
}

wireTablist(tabs, (tab) => {
  renderTheme(tab.dataset.themeSlug);
  syncThemeUrl(tab.dataset.themeSlug);
});
wireTablist(discordTabs, (tab) => renderDiscordCategory(tab.dataset.discordCat));

quickCards.forEach(card => {
  card.addEventListener('click', () => {
    const slug = card.dataset.jumpTheme;
    renderTheme(slug);
    syncThemeUrl(slug);
    const tab = tabs.find(t => t.dataset.themeSlug === slug);
    if (tab) revealTab(tab, 'auto');
    document.getElementById('explorer').scrollIntoView({ behavior: scrollBehavior() });
  });
});

document.getElementById('scheme-toggle').addEventListener('click', () => {
  const meta = document.querySelector('meta[name="color-scheme"]');
  const sysDark = matchMedia('(prefers-color-scheme: dark)').matches;
  const curDark = meta.content === 'dark' || (meta.content === 'light dark' && sysDark);
  const target = curDark ? 'light' : 'dark';
  const matchesSys = (target === 'dark') === sysDark;
  try {
    if (matchesSys) localStorage.removeItem('sucrose-brand-scheme');
    else localStorage.setItem('sucrose-brand-scheme', target);
  } catch {}
  meta.content = matchesSys ? 'light dark' : target;
});

window.addEventListener('storage', (e) => {
  if (e.key === 'sucrose-brand-scheme') {
    document.querySelector('meta[name="color-scheme"]').content = e.newValue ?? 'light dark';
  }
});

const copyTimers = new WeakMap();
let lastAnnouncement = '';

function reportCopy(button, ok) {
  const tip = button.nextElementSibling;
  clearTimeout(copyTimers.get(button));
  button.removeAttribute('data-copied');
  button.removeAttribute('data-failed');
  let message = ok ? 'Copied' : 'Copy failed';
  if (message === lastAnnouncement) message += '\\u00A0';
  lastAnnouncement = message;
  tip.textContent = '';
  void button.offsetWidth;
  button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
  requestAnimationFrame(() => (tip.textContent = message));
  copyTimers.set(button, setTimeout(() => {
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');
    tip.textContent = '';
  }, 2000));
}

async function handleCopy(button, target) {
  const text = target.matches('input, textarea') ? target.value : target.textContent.trim();
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    reportCopy(button, true);
  } catch {
    reportCopy(button, false);
  }
}

document.addEventListener('command', (e) => {
  if (e.command.startsWith('--copy')) handleCopy(e.source, e.target);
}, true);

if (!('CommandEvent' in window)) {
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented) return;
    const btn = e.target.closest('button[command^="--copy"]');
    if (!btn) return;
    const target = document.getElementById(btn.getAttribute('commandfor'));
    if (target) handleCopy(btn, target);
  });
}

renderTheme(activeSlug);
renderDiscordCategory(activeDiscordCat);
const initialTab = tabs.find(t => t.dataset.themeSlug === activeSlug);
if (initialTab) revealTab(initialTab, 'auto');
fadeEls.forEach(updateScrollFade);
</script>
</body>
</html>
`;
}
