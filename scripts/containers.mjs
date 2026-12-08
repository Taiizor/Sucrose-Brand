/**
 * Pure binary encoders for native Windows (.ico) and macOS (.icns) icon containers.
 * Embeds compressed PNG payloads per Vista+/macOS 10.7+ container specifications.
 */

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function assertPng(buf, label) {
  const b = Buffer.isBuffer(buf) ? buf : Buffer.from(buf);
  if (b.length < 24 || !b.subarray(0, 8).equals(PNG_MAGIC)) {
    throw new Error(`Invalid PNG buffer for ${label}`);
  }
  return b;
}

/**
 * Encodes an array of `{ size, buffer }` entries into a multi-resolution Windows `.ico`.
 */
export function encodeIco(frames) {
  if (!frames.length) throw new Error('encodeIco requires at least one frame');

  const count = frames.length;
  const headerSize = 6;
  const dirEntrySize = 16;
  const dirSize = headerSize + count * dirEntrySize;

  const pngs = frames.map((fr) => assertPng(fr.buffer, `ico-${fr.size}`));
  const totalPayload = pngs.reduce((sum, b) => sum + b.length, 0);
  const out = Buffer.alloc(dirSize + totalPayload);

  // ICONDIR header: reserved=0, type=1 (ICO), count
  out.writeUInt16LE(0, 0);
  out.writeUInt16LE(1, 2);
  out.writeUInt16LE(count, 4);

  let offset = dirSize;
  frames.forEach((fr, idx) => {
    const pngBuf = pngs[idx];
    const dim = fr.size >= 256 ? 0 : fr.size;
    const entryPos = headerSize + idx * dirEntrySize;

    out.writeUInt8(dim, entryPos + 0);      // bWidth (0 means 256)
    out.writeUInt8(dim, entryPos + 1);      // bHeight (0 means 256)
    out.writeUInt8(0, entryPos + 2);        // bColorCount (0 = truecolor)
    out.writeUInt8(0, entryPos + 3);        // bReserved
    out.writeUInt16LE(1, entryPos + 4);     // wPlanes
    out.writeUInt16LE(32, entryPos + 6);    // wBitCount
    out.writeUInt32LE(pngBuf.length, entryPos + 8);  // dwBytesInRes
    out.writeUInt32LE(offset, entryPos + 12);        // dwImageOffset

    pngBuf.copy(out, offset);
    offset += pngBuf.length;
  });

  return out;
}

/** Standard Apple OSType codes paired with target pixel widths. */
export const ICNS_SLOTS = [
  { type: 'icp4', size: 16 },
  { type: 'icp5', size: 32 },
  { type: 'icp6', size: 64 },
  { type: 'ic07', size: 128 },
  { type: 'ic08', size: 256 },
  { type: 'ic09', size: 512 },
  { type: 'ic10', size: 1024 },
];

/** Xcode `AppIcon.iconset` file names paired with their pixel sizes. */
export const MACOS_ICONSET = [
  { file: 'icon_16x16.png', size: 16 },
  { file: 'icon_16x16@2x.png', size: 32 },
  { file: 'icon_32x32.png', size: 32 },
  { file: 'icon_32x32@2x.png', size: 64 },
  { file: 'icon_128x128.png', size: 128 },
  { file: 'icon_128x128@2x.png', size: 256 },
  { file: 'icon_256x256.png', size: 256 },
  { file: 'icon_256x256@2x.png', size: 512 },
  { file: 'icon_512x512.png', size: 512 },
  { file: 'icon_512x512@2x.png', size: 1024 },
];

/**
 * Encodes an array of `{ type, buffer }` entries into an Apple `.icns` container.
 */
export function encodeIcns(slots) {
  if (!slots.length) throw new Error('encodeIcns requires at least one slot');

  const chunks = slots.map((slot) => {
    if (slot.type.length !== 4) {
      throw new Error(`ICNS chunk OSType must be 4 ASCII chars: ${slot.type}`);
    }
    const pngBuf = assertPng(slot.buffer, `icns-${slot.type}`);
    const chunk = Buffer.alloc(8 + pngBuf.length);
    chunk.write(slot.type, 0, 4, 'ascii');
    chunk.writeUInt32BE(chunk.length, 4);
    pngBuf.copy(chunk, 8);
    return chunk;
  });

  const totalLen = 8 + chunks.reduce((sum, c) => sum + c.length, 0);
  const out = Buffer.alloc(totalLen);
  out.write('icns', 0, 4, 'ascii');
  out.writeUInt32BE(totalLen, 4);

  let offset = 8;
  for (const chunk of chunks) {
    chunk.copy(out, offset);
    offset += chunk.length;
  }

  return out;
}

/**
 * Encodes `{ size, rgba }` entries (premultiplied RGBA bytes from `@resvg/resvg-js`)
 * into a classic Win32 32-bit BGRA DIB + AND mask `.ico` compatible with GDI+ (`Image.FromFile`).
 */
export function encodeDibIco(frames) {
  if (!frames.length) throw new Error('encodeDibIco requires at least one frame');

  const count = frames.length;
  const headerSize = 6;
  const dirEntrySize = 16;
  const dirSize = headerSize + count * dirEntrySize;

  const dibs = frames.map((fr) => {
    const w = fr.size;
    const h = fr.size;
    const src = fr.rgba;
    if (!src || src.length !== w * h * 4) {
      throw new Error(`Invalid RGBA buffer for DIB ICO frame ${w}x${h}`);
    }
    const xorSize = w * h * 4;
    const andStride = Math.ceil(w / 32) * 4;
    const andSize = andStride * h;
    const dib = Buffer.alloc(40 + xorSize + andSize);

    // BITMAPINFOHEADER (biHeight = h * 2 for XOR + AND masks)
    dib.writeUInt32LE(40, 0);
    dib.writeInt32LE(w, 4);
    dib.writeInt32LE(h * 2, 8);
    dib.writeUInt16LE(1, 12);
    dib.writeUInt16LE(32, 14);
    dib.writeUInt32LE(0, 16);
    dib.writeUInt32LE(xorSize + andSize, 20);

    const xorStart = 40;
    const andStart = 40 + xorSize;

    // Bottom-up straight BGRA pixels + 1-bpp AND mask
    for (let row = 0; row < h; row++) {
      const srcY = h - 1 - row;
      for (let x = 0; x < w; x++) {
        const si = (srcY * w + x) * 4;
        let r = src[si];
        let g = src[si + 1];
        let b = src[si + 2];
        const a = src[si + 3];
        if (a > 0 && a < 255) {
          r = Math.min(255, Math.round((r * 255) / a));
          g = Math.min(255, Math.round((g * 255) / a));
          b = Math.min(255, Math.round((b * 255) / a));
        } else if (a === 0) {
          r = 0;
          g = 0;
          b = 0;
          const andByte = andStart + row * andStride + (x >> 3);
          dib[andByte] |= 1 << (7 - (x & 7));
        }
        const di = xorStart + (row * w + x) * 4;
        dib[di + 0] = b;
        dib[di + 1] = g;
        dib[di + 2] = r;
        dib[di + 3] = a;
      }
    }

    return { size: w, buffer: dib };
  });

  const totalPayload = dibs.reduce((sum, d) => sum + d.buffer.length, 0);
  const out = Buffer.alloc(dirSize + totalPayload);
  out.writeUInt16LE(0, 0);
  out.writeUInt16LE(1, 2);
  out.writeUInt16LE(count, 4);

  let offset = dirSize;
  dibs.forEach((d, idx) => {
    const dim = d.size >= 256 ? 0 : d.size;
    const entryPos = headerSize + idx * dirEntrySize;
    out.writeUInt8(dim, entryPos + 0);
    out.writeUInt8(dim, entryPos + 1);
    out.writeUInt8(0, entryPos + 2);
    out.writeUInt8(0, entryPos + 3);
    out.writeUInt16LE(1, entryPos + 4);
    out.writeUInt16LE(32, entryPos + 6);
    out.writeUInt32LE(d.buffer.length, entryPos + 8);
    out.writeUInt32LE(offset, entryPos + 12);
    d.buffer.copy(out, offset);
    offset += d.buffer.length;
  });

  return out;
}
