/**
 * Generates crisp PersianFlow PNG icons (16, 32, 48, 128) using pure Node zlib (zero external deps).
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const crcTable = new Uint32Array(256);
for (let i = 0; i < 256; i += 1) {
  let c = i;
  for (let k = 0; k < 8; k += 1) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[i] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, pixels) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y += 1) {
    raw[y * (1 + width * 4)] = 0;
    pixels.copy(raw, y * (1 + width * 4) + 1, y * width * 4, (y + 1) * width * 4);
  }

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function insideRoundedRect(x, y, rx0, ry0, rw, rh, radius) {
  const cx = Math.min(Math.max(x, rx0 + radius), rx0 + rw - radius);
  const cy = Math.min(Math.max(y, ry0 + radius), ry0 + rh - radius);
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= radius * radius;
}

function renderIcon(size) {
  const buf = Buffer.alloc(size * size * 4);
  const radius = size * 0.22;

  for (let py = 0; py < size; py += 1) {
    for (let px = 0; px < size; px += 1) {
      const x = (px + 0.5) / size; // 0..1
      const y = (py + 0.5) / size;
      const sx = px + 0.5;
      const sy = py + 0.5;

      let r = 0, g = 0, b = 0, a = 0;

      if (insideRoundedRect(sx, sy, 0, 0, size, size, radius)) {
        // Deep teal gradient (#0F766E -> #0D9488)
        r = Math.round(15 - y * 2);
        g = Math.round(118 + (1 - y) * 18);
        b = Math.round(110 + (1 - y) * 16);
        a = 255;

        // 3 RTL-aligned crisp horizontal bars
        const topBar = insideRoundedRect(x * 128, y * 128, 34, 38, 62, 12, 6);
        const midBar = insideRoundedRect(x * 128, y * 128, 52, 58, 44, 12, 6);
        const botBar = insideRoundedRect(x * 128, y * 128, 30, 78, 66, 12, 6);

        // RTL direction arrow pointing left next to middle bar
        const ax = x * 128;
        const ay = y * 128;
        const arrow = ax >= 28 && ax <= 44 && Math.abs(ay - 64) <= (ax - 28) * 0.72;

        if (topBar || arrow) {
          r = 255; g = 255; b = 255; a = 255;
        } else if (midBar) {
          r = 204; g = 251; b = 241; a = 255;
        } else if (botBar) {
          r = 153; g = 246; b = 228; a = 255;
        }
      }

      const idx = (py * size + px) * 4;
      buf[idx] = r;
      buf[idx + 1] = g;
      buf[idx + 2] = b;
      buf[idx + 3] = a;
    }
  }

  return encodePNG(size, size, buf);
}

const outDir = path.resolve('persianflow/src/assets/icons');
fs.mkdirSync(outDir, { recursive: true });
for (const size of [16, 32, 48, 128]) {
  fs.writeFileSync(path.join(outDir, `icon-${size}.png`), renderIcon(size));
}
console.log('Generated PersianFlow PNG icons: 16, 32, 48, 128');
