// Cutting a picture out of a PNG and making it larger by whole pixels, with nothing but Node: for the portraits on the
// site's pages, which the game keeps in sheets (scripts/site.ts). Reads what the sheets are: 8 bits a channel or a
// palette of up to 256 colors, not interlaced.

import { deflateSync, inflateSync } from 'node:zlib';

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Width and height of a PNG, from its first bytes. Null for anything else. */
export function pngSize(file: Buffer): { width: number; height: number } | null {
  if (file.length < 24 || !file.subarray(0, 8).equals(SIGNATURE)) return null;
  return { width: file.readUInt32BE(16), height: file.readUInt32BE(20) };
}

export interface Pixels {
  width: number;
  height: number;
  /** Red, green, blue and alpha of each pixel, row by row. */
  rgba: Buffer;
}

/** The pixels of a PNG. */
export function readPng(file: Buffer): Pixels {
  const size = pngSize(file);
  if (!size) throw new Error('not a PNG');
  const { width, height } = size;
  // bytes for each pixel: red, green, blue and alpha (6), red, green and blue (2), or a number in the palette (3)
  const bytes = ({ 6: 4, 2: 3, 3: 1 } as Record<number, number | undefined>)[file[25]];
  if (file[24] !== 8 || !bytes || file[28] !== 0) throw new Error(`a PNG of a kind that is not read here: depth ${file[24]}, color type ${file[25]}, interlace ${file[28]}`);
  const data: Buffer[] = [];
  let palette: Buffer = Buffer.alloc(0);
  let clear: Buffer = Buffer.alloc(0);
  for (let at = 8; at < file.length; ) {
    const length = file.readUInt32BE(at);
    const type = file.toString('latin1', at + 4, at + 8);
    const body = file.subarray(at + 8, at + 8 + length);
    if (type === 'IDAT') data.push(body);
    else if (type === 'PLTE') palette = body;
    else if (type === 'tRNS') clear = body;
    at += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(data));
  const line = width * bytes;
  const plain = Buffer.alloc(line * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (line + 1)];
    const from = y * (line + 1) + 1;
    const to = y * line;
    for (let i = 0; i < line; i++) {
      const left = i >= bytes ? plain[to + i - bytes] : 0;
      const above = y ? plain[to + i - line] : 0;
      const corner = y && i >= bytes ? plain[to + i - line - bytes] : 0;
      let guess = 0;
      if (filter === 1) guess = left;
      else if (filter === 2) guess = above;
      else if (filter === 3) guess = (left + above) >> 1;
      else if (filter === 4) {
        const p = left + above - corner;
        const a = Math.abs(p - left);
        const b = Math.abs(p - above);
        const c = Math.abs(p - corner);
        guess = a <= b && a <= c ? left : b <= c ? above : corner;
      }
      plain[to + i] = (raw[from + i] + guess) & 255;
    }
  }
  if (bytes === 4) return { width, height, rgba: plain };
  const rgba = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    if (bytes === 3) plain.copy(rgba, i * 4, i * 3, i * 3 + 3);
    else palette.copy(rgba, i * 4, plain[i] * 3, plain[i] * 3 + 3);
    rgba[i * 4 + 3] = bytes === 1 && plain[i] < clear.length ? clear[plain[i]] : 255;
  }
  return { width, height, rgba };
}

const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function chunk(type: string, data: Buffer): Buffer {
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  let c = 0xffffffff;
  for (const byte of body) c = CRC[(c ^ byte) & 255] ^ (c >>> 8);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE((c ^ 0xffffffff) >>> 0, body.length + 4);
  return out;
}

/** Pixels as a PNG file. */
export function writePng({ width, height, rgba }: Pixels): Buffer {
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0);
  head.writeUInt32BE(height, 4);
  head.set([8, 6, 0, 0, 0], 8);
  const line = width * 4;
  const raw = Buffer.alloc((line + 1) * height);
  for (let y = 0; y < height; y++) rgba.copy(raw, y * (line + 1) + 1, y * line, (y + 1) * line);
  return Buffer.concat([SIGNATURE, chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

/** A part of a picture, each of its pixels made `scale` pixels wide and high, so that pixel art stays sharp. */
export function cut(from: Pixels, part: { x: number; y: number; w: number; h: number }, scale: number): Pixels {
  if (part.x < 0 || part.y < 0 || part.x + part.w > from.width || part.y + part.h > from.height) throw new Error('the part is not inside the picture');
  const width = part.w * scale;
  const height = part.h * scale;
  const rgba = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const at = ((part.y + Math.floor(y / scale)) * from.width + part.x + Math.floor(x / scale)) * 4;
      from.rgba.copy(rgba, (y * width + x) * 4, at, at + 4);
    }
  }
  return { width, height, rgba };
}
