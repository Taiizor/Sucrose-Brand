/**
 * Bundled font set for deterministic rendering. Every measured, rasterized, or
 * outlined glyph comes from `fonts/`; system fonts are never consulted, so
 * Windows, macOS, and Linux produce identical PNG, ICO, and ICNS output.
 */

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const FONT_DIR = join(import.meta.dir, '..', 'fonts');
export const SANS_FAMILY = 'Inter';
export const MONO_FAMILY = 'Cascadia Mono';

/** Sorted, because resvg walks fonts in load order when it falls back for a missing glyph. */
export const FONT_FILES = readdirSync(FONT_DIR)
  .filter((name) => /\.(ttf|otf)$/i.test(name))
  .sort()
  .map((name) => join(FONT_DIR, name));

/**
 * Latin subset of Inter Variable served by the Brand Kit portal (index.html).
 * Rebuild it with the pyftsubset command in README "Fonts" when the range changes.
 */
export const WEB_FONT = {
  family: SANS_FAMILY,
  file: 'fonts/web/InterVariable-latin.woff2',
  unicodeRange: 'U+0000-024F, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0300-0308, U+2000-206F, U+20A0-20CF, U+2100-214F, U+2190-21FF, U+2212, U+2215, U+FEFF, U+FFFD',
};

/** `font` options shared by every `Resvg` instance in the pipeline. */
export const RESVG_FONT_OPTIONS = {
  loadSystemFonts: false,
  fontFiles: FONT_FILES,
  defaultFontFamily: SANS_FAMILY,
  sansSerifFamily: SANS_FAMILY,
  monospaceFamily: MONO_FAMILY,
};

const XML_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

/** Decodes the XML entities that the SVG builders emit inside text content. */
export function decodeXml(text) {
  return String(text).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entity, body) => {
    if (body[0] !== '#') return XML_ENTITIES[body] ?? entity;
    const hex = body[1] === 'x' || body[1] === 'X';
    return String.fromCodePoint(parseInt(body.slice(hex ? 2 : 1), hex ? 16 : 10));
  });
}

/** Reads the code points mapped by a TrueType/OpenType font's Unicode `cmap` subtables (formats 4 and 12). */
function readCmapCodePoints(buf) {
  let cmap = -1;
  for (let i = 0, n = buf.readUInt16BE(4); i < n; i++) {
    const rec = 12 + i * 16;
    if (buf.toString('latin1', rec, rec + 4) === 'cmap') {
      cmap = buf.readUInt32BE(rec + 8);
      break;
    }
  }
  if (cmap < 0) throw new Error('Font has no cmap table');

  const points = new Set();
  for (let i = 0, n = buf.readUInt16BE(cmap + 2); i < n; i++) {
    const rec = cmap + 4 + i * 8;
    const platformId = buf.readUInt16BE(rec);
    if (platformId !== 0 && platformId !== 3) continue;
    const sub = cmap + buf.readUInt32BE(rec + 4);
    const format = buf.readUInt16BE(sub);

    if (format === 4) {
      const segX2 = buf.readUInt16BE(sub + 6);
      const ends = sub + 14;
      const starts = ends + segX2 + 2;
      const deltas = starts + segX2;
      const rangeOffsets = deltas + segX2;
      for (let s = 0; s < segX2; s += 2) {
        const start = buf.readUInt16BE(starts + s);
        const end = buf.readUInt16BE(ends + s);
        const delta = buf.readUInt16BE(deltas + s);
        const rangeOffset = buf.readUInt16BE(rangeOffsets + s);
        for (let c = start; c <= end && c !== 0xffff; c++) {
          let glyph = (c + delta) & 0xffff;
          if (rangeOffset !== 0) {
            glyph = buf.readUInt16BE(rangeOffsets + s + rangeOffset + (c - start) * 2);
            if (glyph !== 0) glyph = (glyph + delta) & 0xffff;
          }
          if (glyph !== 0) points.add(c);
        }
      }
    } else if (format === 12) {
      for (let g = 0, n2 = buf.readUInt32BE(sub + 12); g < n2; g++) {
        const grp = sub + 16 + g * 12;
        const start = buf.readUInt32BE(grp);
        const end = buf.readUInt32BE(grp + 4);
        const startGlyph = buf.readUInt32BE(grp + 8);
        for (let c = start; c <= end; c++) {
          if (startGlyph + (c - start) !== 0) points.add(c);
        }
      }
    }
  }
  return points;
}

let coverage = null;

function fontCoverage() {
  if (!coverage) {
    coverage = new Set();
    for (const file of FONT_FILES) {
      for (const cp of readCmapCodePoints(readFileSync(file))) coverage.add(cp);
    }
  }
  return coverage;
}

/**
 * Throws when an SVG's `<text>` content uses a character that no bundled font
 * can draw; resvg would otherwise drop the glyph silently.
 */
export function assertGlyphCoverage(svg, label = 'SVG') {
  const cover = fontCoverage();
  const missing = new Set();
  for (const match of svg.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)) {
    for (const ch of decodeXml(match[1].replace(/<[^>]+>/g, ''))) {
      const cp = ch.codePointAt(0);
      if (cp > 0x20 && !cover.has(cp)) missing.add(ch);
    }
  }
  if (missing.size > 0) {
    const list = [...missing].map((ch) => `${ch} (U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')})`);
    throw new Error(`${label} uses characters missing from fonts/: ${list.join(', ')}. See "Fonts" in README.md.`);
  }
}
