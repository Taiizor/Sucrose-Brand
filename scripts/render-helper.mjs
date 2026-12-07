/**
 * SVG rasterization and sheet composition utilities powered by `@resvg/resvg-js`.
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';

let CachedResvg = null;

export async function getResvg() {
  if (CachedResvg) return CachedResvg;
  try {
    const mod = await import('@resvg/resvg-js');
    CachedResvg = mod.Resvg;
    return CachedResvg;
  } catch {
    const pkgHint = process.env.RESVG_PKG_PATH;
    if (pkgHint) {
      const req = createRequire(pkgHint);
      const mod = req('@resvg/resvg-js');
      CachedResvg = mod.Resvg;
      return CachedResvg;
    }
    throw new Error(
      'Cannot resolve @resvg/resvg-js. Install it with `bun add -d @resvg/resvg-js` or set RESVG_PKG_PATH.'
    );
  }
}

/** Rasterizes an SVG string cleanly to a PNG Buffer at exact target pixel width. */
export async function renderPng(svg, width) {
  const Resvg = await getResvg();
  const res = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    font: { loadSystemFonts: true, defaultFontFamily: 'Segoe UI' },
  });
  return res.render().asPng();
}

/** Rasterizes an SVG string to raw premultiplied RGBA pixel bytes at exact target width. */
export async function renderRgba(svg, width) {
  const Resvg = await getResvg();
  const rendered = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    font: { loadSystemFonts: true, defaultFontFamily: 'Segoe UI' },
  }).render();
  return { size: rendered.width, rgba: rendered.pixels };
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Renders a layered presentation sheet SVG combining vector shapes, text, and pre-rasterized PNG sprites,
 * then writes the final sheet PNG to disk.
 */
export async function renderSheet({ out, width, height, bg = '#0B0F19', items }) {
  let body = `<rect width="${width}" height="${height}" fill="${bg}"/>`;

  for (const it of items) {
    if (it.kind === 'rect') {
      const stroke = it.stroke ? ` stroke="${it.stroke}" stroke-width="${it.sw || 1}"` : '';
      const op = it.opacity !== undefined ? ` fill-opacity="${it.opacity}"` : '';
      body += `<rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="${it.rx || 0}" fill="${it.fill}"${op}${stroke}/>`;
    } else if (it.kind === 'text') {
      const anchor = it.anchor ? ` text-anchor="${it.anchor}"` : '';
      const ls = it.ls ? ` letter-spacing="${it.ls}"` : '';
      body += `<text x="${it.x}" y="${it.y}" font-family="'Segoe UI', Arial, sans-serif" font-size="${it.fs || 16}" font-weight="${it.fw || 600}" fill="${it.fill || '#F8FAFC'}"${anchor}${ls}>${escapeXml(it.text)}</text>`;
    } else if (it.kind === 'img') {
      const w = it.w ?? it.size;
      const h = it.h ?? it.size;
      const b64 = Buffer.from(it.pngBuffer).toString('base64');
      const clipAttr = it.rx
        ? (() => {
            const cid = `sc-${Math.round(it.x)}-${Math.round(it.y)}-${w}`;
            body = body.replace(
              `<rect width="${width}" height="${height}" fill="${bg}"/>`,
              `<rect width="${width}" height="${height}" fill="${bg}"/><clipPath id="${cid}"><rect x="${it.x}" y="${it.y}" width="${w}" height="${h}" rx="${it.rx}"/></clipPath>`
            );
            return ` clip-path="url(#${cid})"`;
          })()
        : '';
      body += `<image x="${it.x}" y="${it.y}" width="${w}" height="${h}"${clipAttr} href="data:image/png;base64,${b64}"/>`;
    }
  }

  const sheetSvg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`;
  const finalPng = await renderPng(sheetSvg, width);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, finalPng);
}
