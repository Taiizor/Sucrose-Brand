/**
 * Builds distributable ZIP archives in `dist/` for individual themes,
 * shared assets, and the complete Sucrose Brand Kit with zero external dependencies.
 */

import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, relative } from 'node:path';
import { deflateRawSync } from 'node:zlib';
import { loadTokensConfig } from './palettes.mjs';

const ROOT = join(import.meta.dir, '..');
const DIST_DIR = join(ROOT, 'dist');
const STORE_EXTS = new Set(['.png', '.ico', '.icns', '.zip', '.jpg', '.jpeg', '.webp']);

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[i] = c >>> 0;
  }
  return table;
})();

/** Computes unsigned IEEE 802.3 CRC-32 checksum for a payload buffer. */
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

/** Converts a Date into MS-DOS packed time and date integers for PKZIP headers. */
function dosTimestamp(date) {
  const yr = Math.max(1980, date.getFullYear()) - 1980;
  const dosTime = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1);
  const dosDate = (yr << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return { dosTime, dosDate };
}

/** Encodes `{ name, data, mtime }` entries into a standard PKZIP archive Buffer. */
function encodeZip(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name.replace(/\\/g, '/'), 'utf8');
    const raw = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(entry.data);
    const useStore = STORE_EXTS.has(extname(entry.name).toLowerCase()) || raw.length < 64;
    const payload = useStore ? raw : deflateRawSync(raw, { level: 9 });
    const method = useStore ? 0 : 8;
    const crc = crc32(raw);
    const { dosTime, dosDate } = dosTimestamp(entry.mtime || new Date());

    const localHdr = Buffer.alloc(30);
    localHdr.writeUInt32LE(0x04034b50, 0);
    localHdr.writeUInt16LE(20, 4);        // version needed
    localHdr.writeUInt16LE(0x0800, 6);    // UTF-8 filename flag
    localHdr.writeUInt16LE(method, 8);
    localHdr.writeUInt16LE(dosTime, 10);
    localHdr.writeUInt16LE(dosDate, 12);
    localHdr.writeUInt32LE(crc, 14);
    localHdr.writeUInt32LE(payload.length, 18);
    localHdr.writeUInt32LE(raw.length, 22);
    localHdr.writeUInt16LE(nameBuf.length, 26);
    localHdr.writeUInt16LE(0, 28);

    const centralHdr = Buffer.alloc(46);
    centralHdr.writeUInt32LE(0x02014b50, 0);
    centralHdr.writeUInt16LE(20, 4);      // version made by
    centralHdr.writeUInt16LE(20, 6);      // version needed
    centralHdr.writeUInt16LE(0x0800, 8);  // UTF-8 filename flag
    centralHdr.writeUInt16LE(method, 10);
    centralHdr.writeUInt16LE(dosTime, 12);
    centralHdr.writeUInt16LE(dosDate, 14);
    centralHdr.writeUInt32LE(crc, 16);
    centralHdr.writeUInt32LE(payload.length, 20);
    centralHdr.writeUInt32LE(raw.length, 24);
    centralHdr.writeUInt16LE(nameBuf.length, 28);
    centralHdr.writeUInt16LE(0, 30);
    centralHdr.writeUInt16LE(0, 32);
    centralHdr.writeUInt16LE(0, 34);
    centralHdr.writeUInt16LE(0, 36);
    centralHdr.writeUInt32LE(0, 38);
    centralHdr.writeUInt32LE(offset, 42);

    localParts.push(localHdr, nameBuf, payload);
    centralParts.push(centralHdr, nameBuf);
    offset += localHdr.length + nameBuf.length + payload.length;
  }

  const centralSize = centralParts.reduce((s, b) => s + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralSize, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, ...centralParts, eocd]);
}

/** Collects ZIP entry descriptors cleanly from files or recursive directories relative to `ROOT`. */
function collectEntries(relTargets) {
  const entries = [];
  const visit = (absPath) => {
    const st = statSync(absPath);
    if (st.isDirectory()) {
      for (const name of readdirSync(absPath).sort()) {
        visit(join(absPath, name));
      }
      return;
    }
    entries.push({
      name: relative(ROOT, absPath).replace(/\\/g, '/'),
      data: readFileSync(absPath),
      mtime: st.mtime,
    });
  };
  for (const rel of relTargets) visit(join(ROOT, rel));
  return entries;
}

/** Writes one archive file inside `dist/` and prints its summary. */
function writeBundle(filename, targets) {
  const entries = collectEntries(targets);
  const zipBuf = encodeZip(entries);
  const outPath = join(DIST_DIR, filename);
  writeFileSync(outPath, zipBuf);
  const mb = (zipBuf.length / (1024 * 1024)).toFixed(2);
  console.log(`  [zip] ${filename} (${entries.length} files, ${mb} MB)`);
}

function main() {
  const config = loadTokensConfig(ROOT);
  const version = config.meta.version || '2.0.0';
  const themeArg = process.argv.find((a) => a.startsWith('--theme='));
  const targetSlug = themeArg ? themeArg.slice('--theme='.length) : null;
  const themes = targetSlug ? config.themes.filter((t) => t.slug === targetSlug) : config.themes;
  if (targetSlug && themes.length === 0) {
    throw new Error(`Unknown theme slug for --theme=: "${targetSlug}"`);
  }

  rmSync(DIST_DIR, { recursive: true, force: true });
  mkdirSync(DIST_DIR, { recursive: true });
  console.log(`Building Sucrose Brand Kit v${version} bundles in dist/ ...`);

  for (const theme of themes) {
    writeBundle(`sucrose-brand-${theme.slug}-v${version}.zip`, [
      join('brands', theme.slug),
      'tokens.json',
      'LICENSE',
    ]);
  }

  writeBundle(`sucrose-brand-shared-v${version}.zip`, [
    'shared',
    'tokens.json',
    'LICENSE',
  ]);

  if (!targetSlug) {
    writeBundle(`sucrose-brand-kit-v${version}.zip`, [
      'brands',
      'shared',
      'index.html',
      'favicon.ico',
      'overview-9-themes.svg',
      'overview-9-themes.png',
      'tokens.json',
      'tokens.schema.json',
      'LICENSE',
      'README.md',
    ]);
  }

  console.log('Done! Brand archive bundles ready in dist/.');
}

main();
