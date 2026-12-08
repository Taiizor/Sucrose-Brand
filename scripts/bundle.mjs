/**
 * Builds distributable ZIP archives in `dist/` for individual themes,
 * shared assets, and the complete Sucrose Brand Kit with zero external dependencies.
 */

import { spawnSync } from 'node:child_process';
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

/**
 * Timestamp stored on every archive entry: `SOURCE_DATE_EPOCH` when set, else
 * the HEAD commit time, so the same commit always yields byte-identical archives.
 */
function archiveDate() {
  const fromEnv = Number(process.env.SOURCE_DATE_EPOCH);
  if (Number.isInteger(fromEnv) && fromEnv > 0) return new Date(fromEnv * 1000);
  const res = spawnSync('git', ['log', '-1', '--format=%ct'], { cwd: ROOT, encoding: 'utf8' });
  const seconds = Number(res.stdout?.trim());
  if (res.status === 0 && Number.isInteger(seconds) && seconds > 0) return new Date(seconds * 1000);
  return new Date(Date.UTC(1980, 0, 1));
}

/** Converts a Date into MS-DOS packed time and date in UTC, so archives do not depend on the local time zone. */
function dosTimestamp(date) {
  const yr = Math.max(1980, date.getUTCFullYear()) - 1980;
  const dosTime = (date.getUTCHours() << 11) | (date.getUTCMinutes() << 5) | (date.getUTCSeconds() >> 1);
  const dosDate = (yr << 9) | ((date.getUTCMonth() + 1) << 5) | date.getUTCDate();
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
    const { dosTime, dosDate } = dosTimestamp(entry.mtime);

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
function collectEntries(relTargets, mtime) {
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
      mtime,
    });
  };
  for (const rel of relTargets) visit(join(ROOT, rel));
  return entries;
}

/** File name of the complete kit archive; the portal's download button links to it. */
export function kitArchiveName(version) {
  return `sucrose-brand-kit-v${version}.zip`;
}

/** Writes one archive file inside `dist/` and prints its summary. */
function writeBundle(filename, targets, mtime) {
  const entries = collectEntries(targets, mtime);
  const zipBuf = encodeZip(entries);
  const outPath = join(DIST_DIR, filename);
  writeFileSync(outPath, zipBuf);
  const mb = (zipBuf.length / (1024 * 1024)).toFixed(2);
  console.log(`  [zip] ${filename} (${entries.length} files, ${mb} MB)`);
}

function main() {
  const config = loadTokensConfig(ROOT);
  const version = config.meta.version;
  const themeArg = process.argv.find((a) => a.startsWith('--theme='));
  const targetSlug = themeArg ? themeArg.slice('--theme='.length) : null;
  const themes = targetSlug ? config.themes.filter((t) => t.slug === targetSlug) : config.themes;
  if (targetSlug && themes.length === 0) {
    throw new Error(`Unknown theme slug for --theme=: "${targetSlug}"`);
  }

  const mtime = archiveDate();
  rmSync(DIST_DIR, { recursive: true, force: true });
  mkdirSync(DIST_DIR, { recursive: true });
  console.log(`Building Sucrose Brand Kit v${version} bundles in dist/ ...`);

  for (const theme of themes) {
    writeBundle(`sucrose-brand-${theme.slug}-v${version}.zip`, [
      join('brands', theme.slug),
      'tokens.json',
      'LICENSE',
    ], mtime);
  }

  writeBundle(`sucrose-brand-shared-v${version}.zip`, [
    'shared',
    'tokens.json',
    'LICENSE',
  ], mtime);

  if (!targetSlug) {
    writeBundle(kitArchiveName(version), [
      'brands',
      'shared',
      'index.html',
      'favicon.ico',
      'fonts/web',
      'fonts/LICENSE-Inter.txt',
      'overview-9-themes.svg',
      'overview-9-themes.png',
      'tokens.json',
      'tokens.schema.json',
      'LICENSE',
      'README.md',
    ], mtime);
  }

  console.log('Done! Brand archive bundles ready in dist/.');
}

if (import.meta.main) main();
