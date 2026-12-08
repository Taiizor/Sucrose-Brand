/**
 * SVG rasterization, text measurement, text outlining, and sheet composition
 * utilities powered by `@resvg/resvg-js` and the bundled fonts in `fonts/`.
 */

import { createRequire } from 'node:module';
import { RESVG_FONT_OPTIONS, SANS_FAMILY, assertGlyphCoverage, decodeXml } from './fonts.mjs';

let CachedResvg = null;

export async function getResvg() {
  if (CachedResvg) return CachedResvg;
  try {
    const mod = await import('@resvg/resvg-js');
    CachedResvg = mod.Resvg;
    return CachedResvg;
  } catch (err) {
    const pkgHint = process.env.RESVG_PKG_PATH;
    if (pkgHint) {
      const req = createRequire(pkgHint);
      const mod = req('@resvg/resvg-js');
      CachedResvg = mod.Resvg;
      return CachedResvg;
    }
    throw new Error(
      `Cannot load @resvg/resvg-js (${err.message}). Install it with \`bun add -d @resvg/resvg-js\` or set RESVG_PKG_PATH.`,
      { cause: err }
    );
  }
}

/** Loaded up front so the synchronous measuring and outlining helpers can use it. */
const Resvg = await getResvg();

function resvgOptions(extra = {}) {
  return { ...extra, font: RESVG_FONT_OPTIONS };
}

/** Rasterizes an SVG string cleanly to a PNG Buffer at exact target pixel width. */
export async function renderPng(svg, width) {
  assertGlyphCoverage(svg);
  return new Resvg(svg, resvgOptions({ fitTo: { mode: 'width', value: width } })).render().asPng();
}

/** Rasterizes an SVG string to raw premultiplied RGBA pixel bytes at exact target width. */
export async function renderRgba(svg, width) {
  assertGlyphCoverage(svg);
  const rendered = new Resvg(svg, resvgOptions({ fitTo: { mode: 'width', value: width } })).render();
  return { size: rendered.width, rgba: rendered.pixels };
}

const measureCache = new Map();

/**
 * Measures a single-line string with the bundled fonts: the distance from the
 * text origin to the right edge of its last inked glyph, letter-spacing included.
 */
export function measureTextPx(text, fontSize, { weight = 400, letterSpacing = 0, family = SANS_FAMILY } = {}) {
  const str = String(text ?? '');
  if (!str.trim()) return 0;
  const key = [str, fontSize, weight, letterSpacing, family].join('\u0000');
  let width = measureCache.get(key);
  if (width === undefined) {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1" viewBox="0 0 1 1">' +
      `<text x="0" y="0" font-family="${escapeXml(family)}" font-size="${fontSize}" font-weight="${weight}" letter-spacing="${letterSpacing}">${escapeXml(str)}</text></svg>`;
    assertGlyphCoverage(svg, `Measured text "${str}"`);
    const bbox = new Resvg(svg, resvgOptions()).getBBox();
    width = bbox ? Math.max(0, bbox.x + bbox.width) : 0;
    measureCache.set(key, width);
  }
  return width;
}

/** Rounds path coordinates to 2 decimals to keep outlined SVGs compact. */
function compactPathData(markup) {
  return markup.replace(/ d="([^"]*)"/g, (_, d) => {
    const short = d.replace(/-?\d*\.\d+/g, (n) => {
      const v = Math.round(Number(n) * 100) / 100;
      return String(Object.is(v, -0) ? 0 : v);
    });
    return ` d="${short}"`;
  });
}

/**
 * Replaces every `<text>` element with the equivalent glyph outlines from the
 * bundled fonts, so the SVG renders identically where those fonts are missing.
 * Each text element must carry its own presentation attributes (nothing
 * inherited from a parent group) and a solid fill; the original string is kept
 * as the outline group's `aria-label`.
 */
export function outlineSvgText(svg) {
  const root = svg.match(/<svg\b[^>]*>/)?.[0];
  if (!root) throw new Error('outlineSvgText: SVG root element not found');
  return svg.replace(/<text\b[^>]*>[\s\S]*?<\/text>/g, (textEl) => {
    const label = decodeXml(textEl.replace(/<[^>]+>/g, ''));
    if (!label.trim()) return '';
    if (textEl.includes('url(')) throw new Error(`outlineSvgText: paint servers are not supported on text "${label}"`);
    const mini = `${root}${textEl}</svg>`;
    assertGlyphCoverage(mini, `Outlined text "${label}"`);
    const body = new Resvg(mini, resvgOptions())
      .toString()
      .replace(/^[\s\S]*?<svg\b[^>]*>/, '')
      .replace(/<\/svg>\s*$/, '')
      .replace('<defs/>', '')
      .replace(/>\s+</g, '><')
      .trim();
    if (!body.includes('<path')) throw new Error(`outlineSvgText: no glyph outlines produced for "${label}"`);
    if (body.includes('<defs')) throw new Error(`outlineSvgText: unexpected definitions while outlining "${label}"`);
    return `<g role="img" aria-label="${escapeXml(label)}">${compactPathData(body)}</g>`;
  });
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Prefixes every id in an SVG and the references to it, so several SVGs can share one document. */
export function prefixSvgIds(svg, prefix) {
  const ids = new Set([...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  if (ids.size === 0) return svg;
  return svg
    .replace(/\bid="([^"]+)"/g, (_, id) => `id="${prefix}${id}"`)
    .replace(/url\(#([^)]+)\)/g, (m, id) => (ids.has(id) ? `url(#${prefix}${id})` : m))
    .replace(/\bhref="#([^"]+)"/g, (m, id) => (ids.has(id) ? `href="#${prefix}${id}"` : m));
}

/**
 * Places a complete SVG document in a sheet as a nested `<svg>` viewport at (x, y, w, h).
 * Its text is outlined against its own root and its ids are prefixed, so nothing collides.
 */
function nestSvg(svg, { x, y, w, h }, prefix) {
  const body = prefixSvgIds(outlineSvgText(svg), prefix).replace(/^\s*<\?xml[^>]*>\s*/, '');
  return body.replace(/<svg\b([^>]*)>/, (_, attrs) => {
    const kept = attrs.replace(/\s(?:x|y|width|height)="[^"]*"/g, '');
    return `<svg x="${x}" y="${y}" width="${w}" height="${h}"${kept}>`;
  });
}

/**
 * Builds a fully vector presentation sheet from rectangles, text, and nested SVG
 * documents (`kind: 'svg'`), so its PNG can be rendered straight from the SVG.
 */
export function buildSheetSvg({ width, height, bg = '#0B0F19', items }) {
  let defs = '';
  let body = `<rect width="${width}" height="${height}" fill="${bg}"/>`;

  items.forEach((it, idx) => {
    if (it.kind === 'rect') {
      const stroke = it.stroke ? ` stroke="${it.stroke}" stroke-width="${it.sw || 1}"` : '';
      const op = it.opacity !== undefined ? ` fill-opacity="${it.opacity}"` : '';
      body += `<rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="${it.rx || 0}" fill="${it.fill}"${op}${stroke}/>`;
    } else if (it.kind === 'text') {
      const anchor = it.anchor ? ` text-anchor="${it.anchor}"` : '';
      const ls = it.ls ? ` letter-spacing="${it.ls}"` : '';
      body += `<text x="${it.x}" y="${it.y}" font-family="'Inter', 'Segoe UI', sans-serif" font-size="${it.fs || 16}" font-weight="${it.fw || 600}" fill="${it.fill || '#F8FAFC'}"${anchor}${ls}>${escapeXml(it.text)}</text>`;
    } else if (it.kind === 'svg') {
      const w = it.w ?? it.size;
      const h = it.h ?? it.size;
      let nested = nestSvg(it.svg, { x: it.x, y: it.y, w, h }, `s${idx}-`);
      if (it.rx) {
        const cid = `clip-${idx}`;
        defs += `<clipPath id="${cid}"><rect x="${it.x}" y="${it.y}" width="${w}" height="${h}" rx="${it.rx}"/></clipPath>`;
        nested = `<g clip-path="url(#${cid})">${nested}</g>`;
      }
      body += nested;
    } else {
      throw new Error(`buildSheetSvg: unknown item kind "${it.kind}"`);
    }
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;
}
