/**
 * Validates design tokens, schema rules, generated SVG/PNG/platform assets,
 * interactive portal links, README links, and LF line endings across Sucrose Brand Kit.
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { loadTokensConfig } from './palettes.mjs';
import { RESVG_FONT_OPTIONS } from './fonts.mjs';
import { getResvg } from './render-helper.mjs';

const ROOT = join(import.meta.dir, '..');
const TEXT_EXTS = new Set(['.mjs', '.json', '.html', '.md', '.yml', '.svg', '.txt']);
const SKIP_DIRS = new Set(['node_modules', '.git', '_site', 'dist']);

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

/** Validates object properties against JSON Schema Draft-07 `required` and `additionalProperties: false`. */
function validateSchemaSection(obj, schemaNode, pathLabel, errors) {
  if (!obj || typeof obj !== 'object' || !schemaNode || typeof schemaNode !== 'object') return;
  if (Array.isArray(schemaNode.required)) {
    for (const reqKey of schemaNode.required) {
      if (!(reqKey in obj)) errors.push(`Missing required key "${pathLabel}.${reqKey}"`);
    }
  }
  if (schemaNode.additionalProperties === false && schemaNode.properties) {
    const allowed = new Set(Object.keys(schemaNode.properties));
    for (const key of Object.keys(obj)) {
      if (!allowed.has(key)) errors.push(`Unknown schema key "${pathLabel}.${key}"`);
    }
  }
}

/** Checks that a file exists on disk and is non-empty. */
function assertFileExists(relPath, errors) {
  const full = join(ROOT, relPath);
  if (!existsSync(full) || statSync(full).size === 0) {
    errors.push(`Missing or empty file: ${relPath}`);
    return false;
  }
  return true;
}

/** Parses an SVG with `@resvg/resvg-js` and verifies non-empty vector geometry and viewBox bounds. */
function verifySvg(relPath, Resvg, errors, customCheck = null) {
  const full = join(ROOT, relPath);
  if (!assertFileExists(relPath, errors)) return;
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
function verifyLocalLinks(relPath, errors, linkPattern) {
  const full = join(ROOT, relPath);
  const content = readFileSync(full, 'utf8');
  for (const match of content.matchAll(linkPattern)) {
    const rawTarget = match[1] || match[2];
    if (!rawTarget || rawTarget.startsWith('http') || rawTarget.startsWith('#') || rawTarget.startsWith('data:') || rawTarget.startsWith('mailto:')) {
      continue;
    }
    const clean = rawTarget.replace(/^\.\//, '').split('#')[0].split('?')[0];
    if (!clean) continue;
    const candidate = join(ROOT, clean);
    if (!existsSync(candidate)) {
      errors.push(`Broken local reference in ${relPath}: ${rawTarget}`);
    }
  }
}

async function main() {
  const errors = [];
  const Resvg = await getResvg();

  const rawTokens = JSON.parse(readFileSync(join(ROOT, 'tokens.json'), 'utf8'));
  const schema = JSON.parse(readFileSync(join(ROOT, 'tokens.schema.json'), 'utf8'));
  const config = loadTokensConfig(ROOT);

  validateSchemaSection(rawTokens, schema, 'tokens', errors);
  validateSchemaSection(rawTokens.meta, schema.properties?.meta, 'tokens.meta', errors);
  const renderSchemaProps = schema.properties?.rendering?.properties || {};
  validateSchemaSection(rawTokens.rendering, schema.properties?.rendering, 'tokens.rendering', errors);
  for (const [section, node] of Object.entries(renderSchemaProps)) {
    if (rawTokens.rendering?.[section]) {
      validateSchemaSection(rawTokens.rendering[section], node, `tokens.rendering.${section}`, errors);
    }
  }

  for (const rootFile of ['favicon.ico', 'index.html', 'README.md', 'robots.txt', 'overview-9-themes.png']) {
    assertFileExists(rootFile, errors);
  }
  verifySvg('overview-9-themes.svg', Resvg, errors);
  verifySvg('shared/banners/github-social-preview.svg', Resvg, errors);
  assertFileExists('shared/banners/github-social-preview.png', errors);
  for (const mono of ['mark-mono.svg', 'mark-mono-dark.svg', 'mark-mono-light.svg', 'mark-mono-paused.svg']) {
    verifySvg(join('shared', 'svg', mono), Resvg, errors);
  }

  const iconBase = config.meta.iconBaseName || 'sucrose';
  const typo = config.rendering.typography;
  const expectedHorizontal = typo.horizontalSubtitle ? `${typo.wordmarkText} ${typo.horizontalSubtitle}` : typo.wordmarkText;
  const bn = config.rendering.banner;
  const [sw, sh] = bn.socialSize || [1280, 640];
  const [hw, hh] = bn.heroSize || [1920, 1080];
  const providers = Object.keys(config.rendering.badges?.providers || {});
  const locales = Object.entries(config.rendering.badges?.locales || {});
  const modes = config.rendering.badges?.modes || ['dark', 'light'];

  let svgCount = 6;
  for (const theme of config.themes) {
    const slug = theme.slug;
    const base = join('brands', slug);
    assertFileExists(join(base, 'theme.json'), errors);
    assertFileExists(join(base, 'preview-sheet.png'), errors);
    assertFileExists(join(base, 'platforms', 'windows', `${iconBase}.ico`), errors);
    assertFileExists(join(base, 'platforms', 'windows', `${iconBase}-tile.ico`), errors);
    assertFileExists(join(base, 'platforms', 'windows', 'TrayIcon.ico'), errors);
    assertFileExists(join(base, 'platforms', 'macos', `${iconBase}.icns`), errors);
    assertFileExists(join(base, 'platforms', 'linux', 'hicolor', 'scalable', 'apps', `${iconBase}.svg`), errors);
    assertFileExists(join(base, 'png', 'banners', `banner-${sw}x${sh}.png`), errors);
    assertFileExists(join(base, 'png', 'banners', `banner-${hw}x${hh}.png`), errors);

    for (const simpleSvg of ['mark.svg', 'app-icon.svg', 'favicon.svg', 'wordmark-stacked-light.svg', 'wordmark-stacked-dark.svg']) {
      verifySvg(join(base, 'svg', simpleSvg), Resvg, errors);
      svgCount++;
    }
    for (const mode of ['light', 'dark']) {
      assertFileExists(join(base, 'png', 'wordmarks', `wordmark-stacked-${mode}.png`), errors);
    }

    for (const mode of ['light', 'dark']) {
      const wmRel = join(base, 'svg', `wordmark-horizontal-${mode}.svg`);
      verifySvg(wmRel, Resvg, errors, (svg, { width, height, bbox }) => {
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
      svgCount++;
      assertFileExists(join(base, 'png', 'wordmarks', `wordmark-horizontal-${mode}.png`), errors);
    }

    for (const bFile of ['banner-social.svg', 'banner-hero.svg', 'banner-reddit-desktop.svg', 'banner-reddit-mobile.svg']) {
      const bRel = join(base, 'svg', bFile);
      verifySvg(bRel, Resvg, errors, (svg, { height }) => {
        if (bn.showSubtitle === false && bn.subtitle && svg.includes(bn.subtitle)) {
          errors.push(`Unexpected subtitle "${bn.subtitle}" in ${bRel}`);
        }
        if (bFile.includes('reddit')) {
          for (const c of svg.matchAll(/<circle\b[^>]*cy="([0-9.]+)"[^>]*r="([0-9.]+)"/g)) {
            const cy = Number(c[1]);
            const r = Number(c[2]);
            if (cy - r < 0 || cy + r > height) {
              errors.push(`Orbital circle overflows ${height}px height in ${bRel} (cy=${cy}, r=${r})`);
            }
          }
        }
      });
      svgCount++;
    }

    for (const [localeCode, localeData] of locales) {
      for (const pid of providers) {
        if (!localeData?.[pid]) continue;
        for (const mode of modes) {
          const stem = `${pid}-${localeCode}-${mode}`;
          verifySvg(join(base, 'badges', 'svg', `${stem}.svg`), Resvg, errors);
          assertFileExists(join(base, 'badges', 'png', `${stem}.png`), errors);
          svgCount++;
        }
      }
    }
  }

  verifyLocalLinks('index.html', errors, /\b(?:href|src)="([^"]+)"/g);
  verifyLocalLinks('README.md', errors, /(?:\b(?:href|src)="([^"]+)"|\]\(([^)]+)\))/g);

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

  if (errors.length > 0) {
    console.error(`Verification FAILED with ${errors.length} issue(s):`);
    for (const err of errors.slice(0, 30)) console.error(`  - ${err}`);
    if (errors.length > 30) console.error(`  ... and ${errors.length - 30} more`);
    process.exit(1);
  }

  console.log(`Verification OK: ${config.themes.length} themes, ${svgCount} SVGs rendered cleanly, ${lfChecked} text/SVG files verified (LF).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
