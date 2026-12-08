<p align="center">
  <a href="https://taiizor.github.io/Sucrose-Brand/">
    <img src="./shared/banners/github-social-preview.png" alt="Sucrose Brand Kit - Visual Identity &amp; Design System" width="100%" />
  </a>
</p>

# Sucrose Brand Kit

Standalone visual identity studio and reproducible asset generator for [**Sucrose Wallpaper Engine**](https://github.com/Taiizor/Sucrose) across **Windows**, **macOS**, and **Linux** (companion brand repository for [`Taiizor/Sucrose`](https://github.com/Taiizor/Sucrose)).

Built around the symmetric 3-arm woven glass **Kinetic Notch** mark in **9 coordinated color themes**, alongside theme-independent tray, portal social, and Discord Rich Presence vector sets.

- **Interactive Explorer:** Open [`index.html`](./index.html) offline over `file://` or host via [GitHub Pages](https://taiizor.github.io/Sucrose-Brand/).
- **9-Theme Overview:** Vector [`overview-9-themes.svg`](./overview-9-themes.svg) & raster [`overview-9-themes.png`](./overview-9-themes.png).
- **Design Tokens & Schema:** Single source of truth in [`tokens.json`](./tokens.json), validated against [`tokens.schema.json`](./tokens.schema.json).

---

## Repository Directory Structure

```text
├── .github/
│   ├── dependabot.yml          # Monthly dependabot updates (bun & actions)
│   └── workflows/
│       ├── pages.yml           # Verify & deploy static Pages for develop
│       ├── release.yml         # Tag/manual ZIP release bundle workflow
│       └── verify.yml          # PR gate (tokens, SVGs, links, stale outputs)
├── .editorconfig               # Consistent UTF-8, LF & 2-space formatting
├── .gitattributes              # LF normalization + strict binary rules
├── .gitignore                  # Deps, archives, OS, _site, dist, editors
├── .nojekyll                   # Static Pages serving without Jekyll
├── LICENSE                     # Strict All-Rights-Reserved visual license
├── README.md                   # Brand manual & asset sync reference
├── bun.lock                    # Reproducible Bun dependency lockfile
├── favicon.ico                 # Default-theme multi-res GitHub Pages favicon
├── fonts/                      # Bundled OFL fonts used by every render
├── index.html                  # Interactive offline Brand Kit & Explorer
├── overview-9-themes.png       # 3x3 high-res comparison grid (9 themes)
├── overview-9-themes.svg       # Pure-vector 3x3 comparison sheet
├── package.json                # Scripts & dev deps (@resvg/resvg-js, ajv)
├── tokens.json                 # Single source of truth (palettes & config)
├── tokens.schema.json          # JSON Schema (Draft-07) for tokens.json
├── scripts/                    # Bun + @resvg/resvg-js generator pipeline
│   ├── generate.mjs            # Main CLI & orchestration entry point
│   ├── palettes.mjs            # tokens.json loader & schema validation
│   ├── svg-factory.mjs         # Marks, lockups, banners, Store, installer
│   ├── tray-menu-factory.mjs   # 13 Soft Glass Launcher tray menu vectors
│   ├── social-factory.mjs      # 7 Portal social media coin vectors
│   ├── discord-factory.mjs     # 108 circle-safe Discord RPC vector assets
│   ├── updater-factory.mjs     # Updater window background textures
│   ├── containers.mjs          # Native .ico (PNG/DIB) & .icns encoders
│   ├── render-helper.mjs       # Rasterizer, text measuring & outlining
│   ├── fonts.mjs               # Bundled font set & glyph coverage check
│   ├── portal-builder.mjs      # Offline-capable index.html generator
│   ├── verify.mjs              # Schema, SVG/PNG/ICO/ICNS, link & LF checks
│   ├── check-drift.mjs         # Fails when any committed output is stale
│   ├── check-version.mjs       # Tag, tokens.json & package.json versions
│   └── bundle.mjs              # Zero-dep ZIP packager for dist/ archives
├── shared/                     # Theme-independent shared assets
│   ├── svg/                    # mark-mono.svg + dark/light/paused SVG
│   ├── png/                    # Monochrome cutouts (64..1024px)
│   ├── banners/                # Unified repo GitHub Social Preview
│   │   ├── github-social-preview.svg
│   │   └── github-social-preview.png
│   ├── tray/                   # Taskbar & system tray icons
│   │   ├── TrayIconGray.ico            # Windows paused taskbar state icon
│   │   ├── TrayIconTemplate[@2x].png   # macOS menu bar monochrome icon
│   │   ├── tray-{mono-light,mono-dark,paused}-{16..64}.png
│   │   └── menu/               # 13 Launcher ContextMenuStrip icons
│   │       ├── svg/ & png/     # 13 menu vectors + 64px PNGs
│   │       ├── ico/            # 32-bit GDI+ DIB .ico (16..64px)
│   │       └── contact-sheet.png
│   │       # 11 drop-ins: Change, ColorPalette, DashboardLayout,
│   │       #   Engineering, Exit, Fire, LightOff, LightOn, Reload,
│   │       #   Sent, TestTube
│   │       # 2 dedicated: UpdateCheck, WallpaperChange
│   ├── social-media/           # 7 Portal social coins (svg/, png/ 64px)
│   │   └── contact-sheet.png   # Email, YouTube, Facebook, Instagram,
│   │                           #   Twitter, Reddit, LinkedIn
│   └── discord/                # 108 circle-safe 512x512 RPC assets
│       ├── animals/            # 36 critters across 9 species (svg/png)
│       ├── robots/             # 36 robots across 9 series (svg/png)
│       └── monsters/           # 36 monsters across 9 species (svg/png)
└── brands/
    ├── 01-satin-spectrum/      # Balanced Spectrum Variant (Sky · Mint · Amber)
    ├── 02-ocean-mint/          # Cool Hydro Variant
    ├── 03-prism-vivid/         # High-Energy Primary Triad
    ├── 04-sunrise-warm/        # Warm Sunset & Plum
    ├── 05-aurora-nordic/       # Glacial Nordic Variant (Teal · Indigo)
    ├── 06-sucrose-classic/     # Heritage Vivid Sky · Leaf · Gold
    ├── 07-slate-ice/           # Minimal Enterprise Blue & Slate
    ├── 08-pastel-silk/         # Soft Periwinkle · Sage · Peach
    └── 09-royal-gold/          # Deep Dark Edition (Sapphire · Gold)
```

Each folder under `brands/<slug>/` uses an identical layout:

```text
brands/01-satin-spectrum/
├── badges/
│   ├── svg/                    # {provider}-{locale}-{dark,light}.svg
│   └── png/                    # 500x148 localized download & store badges
├── microsoft-store/
│   ├── svg/                    # Partner Center vectors & store-tile-square
│   ├── clean/                  # 36 PNGs: 29 squares + 7 scenes
│   └── branded/                # 8 Store box tiles + 7 branded posters
├── updater/
│   ├── svg/                    # background-{circuit,shards,...}.svg (1024px)
│   └── png/                    # background-<style>-{350,700}.png
├── installer/
│   ├── svg/                    # background-{wide,square}.svg (no text)
│   └── png/                    # wide 1920x1080, square 400 & 800 px
├── theme.json                  # Single-theme color palette specification
├── preview-sheet.svg           # Vector sheet (surfaces, sizes, banner)
├── preview-sheet.png           # 1440x960 render of preview-sheet.svg
├── svg/
│   ├── mark.svg                # Primary transparent emblem (1024x1024)
│   ├── app-icon.svg            # macOS-proportioned squircle (1024x1024)
│   ├── favicon.svg             # Optical small-size mark (16px-48px)
│   ├── wordmark-horizontal-{light,dark}.svg
│   ├── wordmark-stacked-{light,dark}.svg
│   ├── banner-social.svg       # 1280x640 GitHub Social Preview vector
│   ├── banner-hero.svg         # 1920x1080 widescreen hero splash vector
│   ├── banner-reddit-desktop.svg # 1072x128 Reddit desktop banner vector
│   └── banner-reddit-mobile.svg  # 1080x128 Reddit mobile banner vector
├── png/
│   ├── mark/                   # mark-{16..1024}.png (12 icon sizes)
│   ├── app-icon/               # app-icon-{64,128,256,512,1024}.png
│   ├── wordmarks/              # Rasterized light/dark lockups
│   └── banners/                # Social, hero & Reddit banners (1x & @2x)
└── platforms/
    ├── windows/
    │   ├── sucrose.ico         # Multi-res transparent ICO (16..256)
    │   ├── sucrose-tile.ico    # Multi-res dark squircle tile ICO (16..256)
    │   └── TrayIcon.ico        # Taskbar/notification tray ICO (16..64)
    ├── macos/
    │   ├── sucrose.icns        # Apple ICNS bundle (16px..1024px)
    │   └── AppIcon.iconset/    # Standard Xcode iconset (1x & @2x PNG)
    └── linux/
        └── hicolor/            # Freedesktop PNG icons + scalable SVG
```

---

## Color Themes

<p align="center">
  <a href="./overview-9-themes.png">
    <img src="./overview-9-themes.png" alt="Sucrose 9 Brand Color Themes Overview" width="100%" />
  </a>
</p>

| # | Theme | Role | Arm 1 | Arm 2 | Arm 3 |
|---|---|---|---|---|---|
| 01 | **Satin Spectrum**<br>[`01-satin-spectrum`](./brands/01-satin-spectrum/) | Balanced Variant | `#6BC4F6` →<br>`#4472DF` | `#7BE3C4` →<br>`#3ABA98` | `#F5C466` →<br>`#E27E66` |
| 02 | **Ocean & Mint**<br>[`02-ocean-mint`](./brands/02-ocean-mint/) | Cool Hydro | `#60A5FA` →<br>`#2563EB` | `#38BDF8` →<br>`#0284C7` | `#34D399` →<br>`#0D9488` |
| 03 | **Prism Vivid**<br>[`03-prism-vivid`](./brands/03-prism-vivid/) | Primary Triad | `#38BDF8` →<br>`#1D4ED8` | `#FCD34D` →<br>`#F59E0B` | `#FB7185` →<br>`#E11D48` |
| 04 | **Sunrise Warm**<br>[`04-sunrise-warm`](./brands/04-sunrise-warm/) | Warm Atmospheric | `#FBBF24` →<br>`#EA580C` | `#FB7185` →<br>`#DB2777` | `#A78BFA` →<br>`#6D28D9` |
| 05 | **Aurora Nordic**<br>[`05-aurora-nordic`](./brands/05-aurora-nordic/) | Glacial Nordic | `#5EEAD4` →<br>`#0F766E` | `#60A5FA` →<br>`#2563EB` | `#A5B4FC` →<br>`#4F46E5` |
| 06 | **Sucrose Classic**<br>[`06-sucrose-classic`](./brands/06-sucrose-classic/) | Heritage Tribute | `#38BDF8` →<br>`#2563EB` | `#4ADE80` →<br>`#16A34A` | `#FDE047` →<br>`#EAB308` |
| 07 | **Slate Ice**<br>[`07-slate-ice`](./brands/07-slate-ice/) | Mono-Accent | `#38BDF8` →<br>`#0284C7` | `#E2E8F0` →<br>`#94A3B8` | `#64748B` →<br>`#334155` |
| 08 | **Pastel Silk**<br>[`08-pastel-silk`](./brands/08-pastel-silk/) | Soft Aesthetic | `#93C5FD` →<br>`#6366F1` | `#86EFAC` →<br>`#34D399` | `#FDBA74` →<br>`#F472B6` |
| 09 | **Royal Gold**<br>[`09-royal-gold`](./brands/09-royal-gold/) | Deep Dark | `#60A5FA` →<br>`#1E40AF` | `#2DD4BF` →<br>`#0F766E` | `#FCD34D` →<br>`#D97706` |

### Default Theme Spotlight (`04-sunrise-warm`)

<p align="center">
  <a href="./brands/04-sunrise-warm/preview-sheet.png">
    <img src="./brands/04-sunrise-warm/preview-sheet.png" alt="Sunrise Warm Default Brand Sheet" width="100%" />
  </a>
</p>

<table>
  <tr>
    <td colspan="2" align="center">
      <a href="./brands/04-sunrise-warm/png/banners/banner-reddit-desktop-2144x256.png">
        <img src="./brands/04-sunrise-warm/png/banners/banner-reddit-desktop-1072x128.png" alt="Sunrise Warm Reddit Desktop Banner" width="100%" />
      </a>
      <br><sub><b>Reddit Desktop Banner</b> - <code>1072x128</code> / <code>2144x256</code></sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <a href="./brands/04-sunrise-warm/png/banners/banner-reddit-mobile-2160x256.png">
        <img src="./brands/04-sunrise-warm/png/banners/banner-reddit-mobile-1080x128.png" alt="Sunrise Warm Reddit Mobile Banner" width="100%" />
      </a>
      <br><sub><b>Reddit Mobile Banner</b> - <code>1080x128</code> / <code>2160x256</code></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <a href="./brands/04-sunrise-warm/badges/png/microsoft-en-GB-dark.png">
        <img src="./brands/04-sunrise-warm/badges/png/microsoft-en-GB-dark.png" alt="Microsoft Store Badge" width="240" />
      </a>
      <a href="./brands/04-sunrise-warm/badges/png/github-en-GB-dark.png">
        <img src="./brands/04-sunrise-warm/badges/png/github-en-GB-dark.png" alt="GitHub Releases Badge" width="240" />
      </a>
    </td>
    <td width="50%" align="center">
      <a href="./brands/04-sunrise-warm/badges/png/sourceforge-en-GB-dark.png">
        <img src="./brands/04-sunrise-warm/badges/png/sourceforge-en-GB-dark.png" alt="SourceForge Badge" width="240" />
      </a>
      <a href="./brands/04-sunrise-warm/badges/png/sucrose-en-GB-dark.png">
        <img src="./brands/04-sunrise-warm/badges/png/sucrose-en-GB-dark.png" alt="Official Sucrose Website Badge" width="240" />
      </a>
    </td>
  </tr>
</table>

---

## Shared Visual Sets

<table>
  <tr>
    <td width="50%" align="center">
      <a href="./shared/tray/menu/contact-sheet.png">
        <img src="./shared/tray/menu/contact-sheet.png" alt="Launcher Tray Menu Icons (13)" width="100%" />
      </a>
      <br><sub><b>Launcher Tray Menu (13)</b> - <code>shared/tray/menu/</code></sub>
    </td>
    <td width="50%" align="center">
      <a href="./shared/social-media/contact-sheet.png">
        <img src="./shared/social-media/contact-sheet.png" alt="Portal Social Media Coins (7)" width="100%" />
      </a>
      <br><sub><b>Portal Social Coins (7)</b> - <code>shared/social-media/</code></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <a href="./shared/discord/animals/contact-sheet.png">
        <img src="./shared/discord/animals/contact-sheet.png" alt="Discord Animals Contact Sheet (36)" width="100%" />
      </a>
      <br><sub><b>Discord Animals (36)</b> - <code>shared/discord/animals/</code></sub>
    </td>
    <td width="50%" align="center">
      <a href="./shared/discord/robots/contact-sheet.png">
        <img src="./shared/discord/robots/contact-sheet.png" alt="Discord Robots Contact Sheet (36)" width="100%" />
      </a>
      <br><sub><b>Discord Robots (36)</b> - <code>shared/discord/robots/</code></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <a href="./shared/discord/monsters/contact-sheet.png">
        <img src="./shared/discord/monsters/contact-sheet.png" alt="Discord Monsters Contact Sheet (36)" width="100%" />
      </a>
      <br><sub><b>Discord Monsters (36)</b> - <code>shared/discord/monsters/</code></sub>
    </td>
    <td width="50%" align="center">
      <a href="./brands/04-sunrise-warm/png/banners/banner-1280x640.png">
        <img src="./brands/04-sunrise-warm/png/banners/banner-1280x640.png" alt="Sunrise Warm App Social Banner" width="100%" />
      </a>
      <br><sub><b>Sunrise Warm App Banner</b> - <code>brands/04-sunrise-warm/</code></sub>
    </td>
  </tr>
</table>

---

## Syncing Assets to `Taiizor/Sucrose`

Because `Sucrose-Brand` is maintained separately from the main application repository, copy only the final runtime assets from your selected active theme and `shared/` into [`Taiizor/Sucrose`](https://github.com/Taiizor/Sucrose):

| Source in `Sucrose-Brand` | Target in `Taiizor/Sucrose` | Notes |
|---|---|---|
| `brands/<theme>/platforms/windows/`<br>`{sucrose,TrayIcon}.ico`<br>`shared/tray/TrayIconGray.ico` | App binary<br>`Sucrose.Shared.Launcher/`<br>`Assets/` | Active theme app & tray icons |
| `brands/<theme>/badges/png/*.png` | `.images/Badges/` | Localized Microsoft, GitHub, SourceForge &amp; Website badges |
| `brands/<theme>/microsoft-store/`<br>`{clean,branded}/*.png` | `.images/Microsoft Store/`<br>Partner Center | Non-stretched Win32 Store artwork |
| `shared/discord/`<br>`{animals,robots,monsters}/`<br>`png/*.png` | `.images/Discord/`<br>Discord Dev Portal | 108 circle-safe `512x512` RPC assets |
| `shared/tray/menu/{ico,png}/*` | `src/Shared/`<br>`Sucrose.Shared.Launcher/`<br>`Assets/` | 32-bit GDI+ DIB `.ico` + `64x64` `.png` menu icons |
| `shared/social-media/png/*.png` | `src/Portal/Sucrose.Portal/`<br>`Assets/Social/` | `64x64` HiDPI coins for `OtherAbout.xaml` |
| `brands/<theme>/installer/png/*.png` | `src/Bundle/Sucrose.Bundle/`<br>`Assets/` | Installer window background (replaces `Background1..36.jpg`) |
| `brands/<theme>/updater/png/*.png` | `src/Update/Sucrose.Update/`<br>`Assets/` | Updater window backgrounds (replace `Back1..5.jpg`) |

---

## Regenerating Assets

Every dimension, palette, label, geometry override, and output matrix is controlled by [`tokens.json`](./tokens.json) (`meta`, `rendering`, `themes`) and validated by [`tokens.schema.json`](./tokens.schema.json).

From the repository root (requires [Bun](https://bun.sh) and `@resvg/resvg-js`):

```sh
bun install                  # installs @resvg/resvg-js (or set RESVG_PKG_PATH)
bun run generate             # runs scripts/generate.mjs
bun run verify               # checks schema, every asset, links & LF
bun run check:drift          # regenerates, fails on any stale output
bun run check:version        # package.json & tokens.json versions agree
bun run bundle               # writes theme/shared/full ZIPs into dist/
```

Output is byte-identical on Windows, macOS, and Linux because rendering depends only on the files in this repository (see [Fonts](#fonts)). CI runs `check:drift` on pull requests, on pushes to `develop`, and before releases, and fails if any committed asset differs from a fresh build.

Partial rebuild targets:
- `bun run scripts/generate.mjs --badges-only` - regenerates localized store SVG/PNG badges (`brands/*/badges/`) and `index.html`.
- `bun run scripts/generate.mjs --banners-only` - regenerates social, hero, and Reddit desktop/mobile banners, `preview-sheet.{svg,png}`, and `index.html`.
- `bun run scripts/generate.mjs --wordmarks-only` - regenerates horizontal/stacked wordmark lockups and `preview-sheet.{svg,png}` across all themes.
- `bun run scripts/generate.mjs --discord-only` - regenerates shared 512x512 Discord Rich Presence assets (`shared/discord/{animals,robots,monsters}/`) and `index.html`.
- `bun run scripts/generate.mjs --tray-only` - regenerates Launcher tray menu icons (`shared/tray/menu/{svg,png,ico}/`) and `index.html`.
- `bun run scripts/generate.mjs --social-only` - regenerates Portal social media coins (`shared/social-media/{svg,png}/`) and `index.html`.
- `bun run scripts/generate.mjs --store-only` - regenerates Microsoft Partner Center desktop Store assets (`microsoft-store/{svg,clean,branded}/`); accepts optional `--theme=<slug>`.
- `bun run scripts/generate.mjs --updater-only` - regenerates the updater window backgrounds (`brands/*/updater/{svg,png}/`) and `index.html`; accepts optional `--theme=<slug>`.
- `bun run scripts/generate.mjs --installer-only` - regenerates the installer window backgrounds (`brands/*/installer/{svg,png}/`) and `index.html`; accepts optional `--theme=<slug>`.
- `bun run scripts/generate.mjs --repo-banner-only` - regenerates only `shared/banners/github-social-preview.{svg,png}`.
- `bun run scripts/generate.mjs --overview-only` - regenerates only `overview-9-themes.svg` & `overview-9-themes.png`.
- `bun run scripts/generate.mjs --portal-only` - regenerates only `index.html`.

Adding a new badge language (for example `es-ES`) requires only adding an entry under `rendering.badges.locales` in `tokens.json` using canonical BCP-47 `<lang>-<REGION>` format (`en-GB`, `ja-JP`, `tr-TR`, `zh-CN`, `es-ES`) and running `bun run scripts/generate.mjs --badges-only`. Scripts that Inter does not cover (Japanese, Chinese, Korean, Arabic, and so on) also need a matching font in `fonts/`; see [Fonts](#fonts).

### Fonts

Every render uses only the fonts in [`fonts/`](./fonts/); system fonts are never loaded:

| File | Family | Used for | License |
|---|---|---|---|
| `Inter-{Regular,Medium,SemiBold,Bold,ExtraBold}.ttf` | Inter 4.1 | All Latin text (weights 400-800) | [OFL 1.1](./fonts/LICENSE-Inter.txt) |
| `CascadiaMono-{Regular,SemiBold}.ttf` | Cascadia Mono 2407.24 | Monospace labels on contact sheets | [OFL 1.1](./fonts/LICENSE-CascadiaMono.txt) |
| `NotoSansJP-Medium-Subset.otf` | Noto Sans JP (subset) | `ja-JP` badge captions | [OFL 1.1](./fonts/LICENSE-NotoSansCJK.txt) |
| `NotoSansSC-Medium-Subset.otf` | Noto Sans SC (subset) | `zh-CN` badge captions | [OFL 1.1](./fonts/LICENSE-NotoSansCJK.txt) |

Layouts measure text with these fonts instead of estimating its width, and every `<text>` element in the written SVG files is converted to glyph outlines, so the SVGs look the same on machines without the fonts. The original string stays in the outline group's `aria-label`. Generation stops with an error when a text uses a character that none of the fonts can draw.

The two CJK fonts are subsets that hold only the characters of the current badge captions. After adding or changing a Japanese or Chinese caption, rebuild the matching subset from the full font in [notofonts/noto-cjk](https://github.com/notofonts/noto-cjk) (`Sans/SubsetOTF/JP/NotoSansJP-Medium.otf` or `Sans/SubsetOTF/SC/NotoSansSC-Medium.otf`) with [fontTools](https://github.com/fonttools/fonttools), passing every character that locale's captions use:

```sh
pyftsubset NotoSansJP-Medium.otf --text="から入手" \
  --layout-features='*' --name-IDs='*' --name-languages='*' \
  --notdef-outline --output-file=fonts/NotoSansJP-Medium-Subset.otf
```

Keep the two character sets disjoint. resvg picks a fallback glyph by font load order, so a Han character present in both subsets would always be drawn in its Japanese form.

The Brand Kit portal (`index.html`) uses `fonts/web/InterVariable-latin.woff2`, a Latin-only subset of Inter Variable (weights 100-900, optical sizes) that the browser loads with `font-display: swap`. Rebuild it from `InterVariable.ttf` in the [Inter release](https://github.com/rsms/inter/releases) if the character range in `scripts/fonts.mjs` (`WEB_FONT.unicodeRange`) changes:

```sh
pyftsubset InterVariable.ttf --layout-features='*' --flavor=woff2 \
  --unicodes="U+0000-024F,U+2000-206F,U+2190-21FF,..." \
  --output-file=fonts/web/InterVariable-latin.woff2
```

---

## Releasing

[`.github/workflows/release.yml`](./.github/workflows/release.yml) builds and publishes the ZIP archives when a `v*` tag is pushed:

1. Set the new version in both `tokens.json` (`meta.version`) and `package.json` (`version`).
2. Run `bun run generate` (the portal embeds the version), then commit.
3. Tag that commit `v<version>`, for example `v2.1.0`, and push the tag.

The workflow runs `check:version` (the tag, `meta.version`, and `package.json` must agree), `verify`, and `check:drift`, then attaches the archives from `bun run bundle` to a GitHub Release. Archive entries carry the commit time (or `SOURCE_DATE_EPOCH` when set), so the same commit always produces byte-identical ZIPs.

---

## GitHub Pages Deployment

The interactive explorer (`index.html` + `brands/` + `shared/`) deploys automatically via [`.github/workflows/pages.yml`](./.github/workflows/pages.yml) on pushes to `develop` (and supports manual `workflow_dispatch`). The workflow also runs `bun run bundle` and publishes the complete kit archive as `dist/sucrose-brand-kit-v<version>.zip`, which the portal's **Download Kit** button serves, so downloads do not depend on GitHub Releases.

In your GitHub repository settings:
1. Open **Settings → Pages → Build and deployment**.
2. Set **Source** to **GitHub Actions**.
3. Push `develop` to publish the portal at `https://taiizor.github.io/Sucrose-Brand/`.

Crawler rules (the AI/ML scraping opt-out) are not in this repository: crawlers read `robots.txt` only from the root of a host, so they live in [`Taiizor/taiizor.github.io`](https://github.com/Taiizor/taiizor.github.io/blob/main/robots.txt) and are served at `https://taiizor.github.io/robots.txt`, scoped to `/Sucrose-Brand/`.

---

## Brand & Visual Asset License

**All Rights Reserved.** Unlike the open-source application code in [`Taiizor/Sucrose`](https://github.com/Taiizor/Sucrose), every visual asset in this repository (logos, wordmarks, Kinetic Notch emblems, 9 theme packs, Discord critters/robots/monsters, tray menu icons, social coins, Store banners, and color tokens) is strictly proprietary and protected under [`LICENSE`](./LICENSE). Unauthorized redistribution, derivative branding, commercial use, or AI/ML dataset training is prohibited without express written permission (`taiizor@vegalya.com`).

The fonts in [`fonts/`](./fonts/) are third-party works under the SIL Open Font License 1.1 and are not covered by this restriction; see [Fonts](#fonts).
