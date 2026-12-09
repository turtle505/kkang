// The menu-bar icon: Kang's head, built from the same pixel map the page draws, as a PNG made here so no image
// file ships with the app.
import { crc32, deflateSync } from 'node:zlib';
import { KANG, headRows, spriteColors } from '../core/sprite.ts';

/** an 8-bit RGBA PNG from raw pixels (4 bytes each, row by row) */
export function encodePng(width: number, height: number, rgba: Uint8Array): Buffer {
  const chunk = (type: string, data: Buffer): Buffer => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body) >>> 0);
    return Buffer.concat([len, body, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bits per channel
  ihdr[9] = 6; // RGBA
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height); // each row starts with its filter byte (0 = none)
  for (let y = 0; y < height; y++) raw.set(rgba.subarray(y * stride, (y + 1) * stride), y * (stride + 1) + 1);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/** Kang's head, each pixel `scale` wide */
export function headPixels(scale: number): { width: number; height: number; rgba: Uint8Array } {
  const rows = headRows();
  const colors = spriteColors(KANG);
  const width = rows[0].length * scale;
  const height = rows.length * scale;
  const rgba = new Uint8Array(width * height * 4);
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      const hex = colors[ch];
      if (!hex) return;
      const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
      for (let dy = 0; dy < scale; dy++)
        for (let dx = 0; dx < scale; dx++) rgba.set([rgb[0], rgb[1], rgb[2], 255], ((y * scale + dy) * width + x * scale + dx) * 4);
    }),
  );
  return { width, height, rgba };
}

export function trayPng(scale = 3): Buffer {
  const p = headPixels(scale);
  return encodePng(p.width, p.height, p.rgba);
}
