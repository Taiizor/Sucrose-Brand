# Sucrose Brand Kit (`Taiizor/Sucrose-Brand`)

Standalone visual identity studio and reproducible asset generator for [**Sucrose Wallpaper Engine**](https://github.com/Taiizor/Sucrose) across **Windows**, **macOS**, and **Linux** (companion to [`Taiizor/Sucrose`](https://github.com/Taiizor/Sucrose) and [`Taiizor/Store`](https://github.com/Taiizor/Store)).

Built around the symmetric 3-arm woven glass **Kinetic Notch** mark in **9 coordinated color themes**, alongside theme-independent tray, portal social, and Discord Rich Presence vector sets.

- **Interactive Explorer:** Open [`index.html`](./index.html) offline over `file://` or host via GitHub Pages (`https://taiizor.github.io/Sucrose-Brand/`).
- **9-Theme Overview:** Vector [`overview-9-themes.svg`](./overview-9-themes.svg) & raster [`overview-9-themes.png`](./overview-9-themes.png).
- **Design Tokens & Schema:** Single source of truth in [`tokens.json`](./tokens.json), validated against [`tokens.schema.json`](./tokens.schema.json).

---

## Repository Directory Structure

```text
├── .gitignore                  # Dependency, archive, OS, _site, and editor ignores
├── .gitattributes              # LF normalization for text/SVG + strict binary rules
├── .nojekyll                   # Direct static GitHub Pages publishing without Jekyll processing
├── .github/workflows/pages.yml # Automated GitHub Actions deployment for index.html Portal
├── LICENSE                     # Strict All-Rights-Reserved Brand & Visual Assets License
├── robots.txt                  # Opts static pages out of AI/ML image scraping & bulk crawling
├── index.html                  # Interactive offline Brand Kit & Asset Explorer
├── overview-9-themes.png       # 3x3 high-resolution comparison grid of all 9 themes
├── overview-9-themes.svg       # Pure-vector 3x3 comparison sheet across all 9 themes
├── tokens.json                 # Single source of truth for metadata, copy, rendering, and palettes
├── tokens.schema.json          # JSON Schema (Draft-07) validating tokens.json
├── README.md                   # Brand manual & main-repo asset sync reference
├── scripts/                    # Reproducible Bun + @resvg/resvg-js generator pipeline
│   ├── generate.mjs            # Main CLI & asset orchestration entry point
│   ├── palettes.mjs            # Token loader, defaults, and schema validation
│   ├── svg-factory.mjs         # Kinetic Notch brand marks, lockups, banners, Store scenes & badges
│   ├── tray-menu-factory.mjs   # 13 unified Soft Glass Launcher tray context menu vectors
│   ├── social-factory.mjs      # 7 Architectural Kinetic Split-Plane Portal social coin vectors
│   ├── discord-factory.mjs     # 108 circle-safe Discord Rich Presence critters, bots & monsters
│   ├── containers.mjs          # Native .ico (PNG + 32-bit GDI+ DIB) and Apple .icns encoders
│   ├── render-helper.mjs       # @resvg/resvg-js PNG/RGBA rasterizer & sheet compositor
│   └── portal-builder.mjs      # Offline-capable index.html Brand Explorer generator
│
├── shared/                     # Color-neutral & theme-independent shared assets
│   ├── svg/                    # mark-mono.svg (currentColor), mark-mono-dark/light/paused.svg
│   ├── png/                    # Monochrome dark & light cutouts (64..1024px)
│   ├── tray/                   # Taskbar & system tray icons
│   │   ├── TrayIconGray.ico    # Windows paused taskbar state icon
│   │   ├── TrayIconTemplate[@2x].png   # macOS menu bar monochrome template
│   │   ├── tray-{mono-light,mono-dark,paused}-{16..64}.png
│   │   └── menu/               # 13 Launcher ContextMenuStrip icons (svg/, png/ 64px, DIB ico/ 16..64px, contact-sheet.png)
│   │       # 11 drop-ins: Change, ColorPalette, DashboardLayout, Engineering, Exit, Fire, LightOff, LightOn, Reload, Sent, TestTube
│   │       # 2 dedicated: UpdateCheck (App Update), WallpaperChange (Change Wallpaper)
│   ├── social/                 # 7 Portal OtherAbout coins: svg/, png/ 64px, contact-sheet.png
│   │   # Email, YouTube, Facebook, Instagram, Twitter, Reddit, LinkedIn
│   └── discord/                # 108 theme-independent 512x512 circle-safe Discord Rich Presence assets
│       ├── animals/            # 36 animal critters across 9 species (svg/, png/, contact-sheet.png)
│       ├── robots/             # 36 cyber-bot family robots across 9 series (svg/, png/, contact-sheet.png)
│       └── monsters/           # 36 friendly soft-glass monsters across 9 species (svg/, png/, contact-sheet.png)
│
└── brands/
    ├── 01-satin-spectrum/      # Primary Brand Default (Sky Cobalt · Mint · Amber Coral)
    ├── 02-ocean-mint/          # Cool Hydro Variant
    ├── 03-prism-vivid/         # High-Energy Primary Triad
    ├── 04-sunrise-warm/        # Warm Sunset & Plum
    ├── 05-aurora-nordic/       # Glacial Turquoise · Indigo · Lavender
    ├── 06-sucrose-classic/     # Heritage Vivid Sky · Leaf · Gold
    ├── 07-slate-ice/           # Architectural Enterprise Blue & Slate
    ├── 08-pastel-silk/         # Soft Periwinkle · Sage · Peach
    └── 09-royal-gold/          # Deep Dark Edition (Sapphire · Emerald · Gold)
```

Each folder under `brands/<slug>/` uses an identical layout:

```text
brands/01-satin-spectrum/
├── badges/
│   ├── svg/                    # {github,microsoft}-{en-GB,ja-JP,tr-TR,zh-CN}-{dark,light}.svg
│   └── png/                    # 500x148 rasterized dark & light localized store badges
├── microsoft-store/
│   ├── svg/                    # Non-stretched Partner Center vector compositions + store-tile-square.svg
│   ├── clean/                  # 36 PNGs: 29 transparent squares + 7 text-free scenes (Logo-<W>x<H>.png)
│   └── branded/                # 8 Store box tiles + 7 Sucrose-branded promotional/poster PNGs
├── theme.json                  # Single-theme color palette specification
├── preview-sheet.png           # High-res brand sheet (light/dark surfaces, optical sizes, banner, mono)
├── svg/
│   ├── mark.svg                # Primary transparent-background emblem (1024x1024)
│   ├── app-icon.svg            # macOS-proportioned squircle tile icon (1024x1024)
│   ├── favicon.svg             # Optical small-size mark tuned for 16px-48px silhouettes
│   ├── wordmark-horizontal-{light,dark}.svg
│   ├── wordmark-stacked-{light,dark}.svg   # Sucrose / WALLPAPER ENGINE lockup
│   ├── banner-social.svg       # 1280x640 GitHub Social Preview & OpenGraph vector
│   └── banner-hero.svg         # 1920x1080 widescreen hero splash vector
├── png/
│   ├── mark/                   # mark-{16,24,32,48,64,96,128,150,256,300,512,1024}.png
│   ├── app-icon/               # app-icon-{64,128,256,512,1024}.png
│   ├── wordmarks/              # Rasterized lockups (light & dark, horizontal & stacked)
│   └── banners/                # banner-1280x640.png & banner-1920x1080.png
└── platforms/
    ├── windows/
    │   ├── sucrose.ico         # Multi-res transparent mark ICO (16,24,32,48,64,128,256)
    │   ├── sucrose-tile.ico    # Multi-res dark squircle tile ICO (16..256)
    │   └── TrayIcon.ico        # Taskbar/notification tray ICO (16,24,32,48,64)
    ├── macos/
    │   ├── sucrose.icns        # Apple ICNS bundle container (icp4..ic10: 16px..1024px)
    │   └── AppIcon.iconset/    # Standard Xcode iconset (1x & @2x PNG set)
    └── linux/
        └── hicolor/            # Freedesktop {16..512}x{..}/apps/sucrose.png + scalable/apps/sucrose.svg
```

---

## Color Themes

| # | Folder Slug | Theme Name | Role | Arm 1 | Arm 2 | Arm 3 |
|---|---|---|---|---|---|---|
| 01 | `01-satin-spectrum` | Satin Spectrum | Primary Brand Default | `#6BC4F6` → `#4472DF` | `#7BE3C4` → `#3ABA98` | `#F5C466` → `#E27E66` |
| 02 | `02-ocean-mint` | Ocean & Mint | Cool Hydro Variant | `#60A5FA` → `#2563EB` | `#38BDF8` → `#0284C7` | `#34D399` → `#0D9488` |
| 03 | `03-prism-vivid` | Prism Vivid | High-Energy Primary Triad | `#38BDF8` → `#1D4ED8` | `#FCD34D` → `#F59E0B` | `#FB7185` → `#E11D48` |
| 04 | `04-sunrise-warm` | Sunrise Warm | Warm Atmospheric Variant | `#FBBF24` → `#EA580C` | `#FB7185` → `#DB2777` | `#A78BFA` → `#6D28D9` |
| 05 | `05-aurora-nordic` | Aurora Nordic | Nordic Polar Variant | `#5EEAD4` → `#0F766E` | `#60A5FA` → `#2563EB` | `#A5B4FC` → `#4F46E5` |
| 06 | `06-sucrose-classic` | Sucrose Classic | Heritage Vivid Tribute | `#38BDF8` → `#2563EB` | `#4ADE80` → `#16A34A` | `#FDE047` → `#EAB308` |
| 07 | `07-slate-ice` | Slate Ice | Minimal Monochrome-Accent | `#38BDF8` → `#0284C7` | `#E2E8F0` → `#94A3B8` | `#64748B` → `#334155` |
| 08 | `08-pastel-silk` | Pastel Silk | Soft Aesthetic Variant | `#93C5FD` → `#6366F1` | `#86EFAC` → `#34D399` | `#FDBA74` → `#F472B6` |
| 09 | `09-royal-gold` | Royal Gold | Deep Dark Edition | `#60A5FA` → `#1E40AF` | `#2DD4BF` → `#0F766E` | `#FCD34D` → `#D97706` |

---

## Syncing Assets to `Taiizor/Sucrose`

Because `Sucrose-Brand` is maintained separately from the main application repository, copy only the final runtime assets from your selected active theme and `shared/` into [`Taiizor/Sucrose`](https://github.com/Taiizor/Sucrose):

| Source in `Sucrose-Brand` | Target in `Taiizor/Sucrose` | Notes |
|---|---|---|
| `brands/<theme>/platforms/windows/sucrose.ico`, `TrayIcon.ico`, `shared/tray/TrayIconGray.ico` | App binary / `Sucrose.Shared.Launcher/Assets/` | Active theme app & tray icons |
| `brands/<theme>/badges/png/*.png` | `.images/Badges/` | Localized GitHub & Microsoft Store badges |
| `brands/<theme>/microsoft-store/{clean,branded}/*.png` | `.images/Microsoft Store/` & Partner Center | Non-stretched Win32 desktop Store uploads |
| `shared/discord/{animals,robots,monsters}/png/*.png` | `.images/Discord/` & Discord Dev Portal | 108 circle-safe 512x512 RPC art assets |
| `shared/tray/menu/{ico,png}/*` | `src/Shared/Sucrose.Shared.Launcher/Assets/` | 32-bit GDI+ DIB `.ico` + `64x64` `.png` tray menu icons |
| `shared/social/png/*.png` | `src/Portal/Sucrose.Portal/Assets/Social/` | 64x64 HiDPI circular coins for `OtherAbout.xaml` |

---

## Regenerating Assets

Every dimension, palette, label, geometry override, and output matrix is controlled by [`tokens.json`](./tokens.json) (`meta`, `rendering`, `themes`) and validated by [`tokens.schema.json`](./tokens.schema.json).

From the repository root (requires [Bun](https://bun.sh) and `@resvg/resvg-js`):

```sh
bun add -d @resvg/resvg-js   # or pass RESVG_PKG_PATH to an existing install
bun run scripts/generate.mjs
```

Partial rebuild targets:
- `bun run scripts/generate.mjs --badges-only` — regenerates localized store SVG/PNG badges (`brands/*/badges/`) and `index.html`.
- `bun run scripts/generate.mjs --discord-only` — regenerates shared 512x512 Discord Rich Presence assets (`shared/discord/{animals,robots,monsters}/`) and `index.html`.
- `bun run scripts/generate.mjs --tray-only` — regenerates Launcher tray menu icons (`shared/tray/menu/{svg,png,ico}/`) and `index.html`.
- `bun run scripts/generate.mjs --social-only` — regenerates Portal social media coins (`shared/social/{svg,png}/`) and `index.html`.
- `bun run scripts/generate.mjs --store-only` — regenerates Microsoft Partner Center desktop Store assets (`microsoft-store/{svg,clean,branded}/`); accepts optional `--theme=<slug>`.
- `bun run scripts/generate.mjs --overview-only` — regenerates only `overview-9-themes.svg` & `overview-9-themes.png`.
- `bun run scripts/generate.mjs --portal-only` — regenerates only `index.html`.

Adding a new badge language (for example `es-ES`) requires only adding an entry under `rendering.badges.locales` in `tokens.json` using canonical BCP-47 `<lang>-<REGION>` format (`en-GB`, `ja-JP`, `tr-TR`, `zh-CN`, `es-ES`) and running `bun run scripts/generate.mjs --badges-only`.

---

## GitHub Pages Deployment

The interactive explorer (`index.html` + `brands/` + `shared/`) deploys automatically via [`.github/workflows/pages.yml`](./.github/workflows/pages.yml) on pushes to `develop` or `main` (and supports manual `workflow_dispatch`).

In your GitHub repository settings:
1. Open **Settings → Pages → Build and deployment**.
2. Set **Source** to **GitHub Actions**.
3. Push `develop` to publish the portal at `https://taiizor.github.io/Sucrose-Brand/`.

---

## Brand & Visual Asset License

**All Rights Reserved.** Unlike the open-source application code in [`Taiizor/Sucrose`](https://github.com/Taiizor/Sucrose), every visual asset in this repository (logos, wordmarks, Kinetic Notch emblems, 9 theme packs, Discord critters/robots/monsters, tray menu icons, social coins, Store banners, and color tokens) is strictly proprietary and protected under [`LICENSE`](./LICENSE). Unauthorized redistribution, derivative branding, commercial use, or AI/ML dataset training is prohibited without express written permission (`taiizor@vegalya.com`).
