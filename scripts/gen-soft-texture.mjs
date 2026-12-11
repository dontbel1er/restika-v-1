/**
 * Генератор лёгкой фоновой текстуры (зерно + мягкие пятна света).
 *
 * Два файла:
 *   public/img/grain.png  - мелкое зерно (тайл 200x200, бесшовное), видно
 *                           только вблизи: прозрачность пикселей 0-9 из 255
 *   public/img/blobs.png  - крупные размытые пятна света по углам секции
 *                           (не тайлится, растягивается на секцию)
 *
 * Оба файла полупрозрачные: цвет подложки не меняется, поверх проступают
 * только лёгкие блики и крупинки.
 *
 * Запуск: node scripts/gen-soft-texture.mjs
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";

const __dirname = dirname(fileURLToPath(import.meta.url));
const IMG = resolve(__dirname, "../public/img");

// ---------- детерминированный ГПСЧ ----------
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- запись PNG ----------
function crc32(buf) {
  let c;
  const table = crc32.table || (crc32.table = (() => {
    const t = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c;
    }
    return t;
  })());
  let crc = -1;
  for (let i = 0; i < buf.length; i++) crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xff];
  return (crc ^ -1) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function writePng(file, size, pixels) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6; // RGBA

  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    pixels.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }

  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
  writeFileSync(file, png);
  console.log(`ok: ${file} (${size}x${size}, ${(png.length / 1024).toFixed(0)} КБ)`);
}

// ============================================================
// 1. мелкое зерно - тайл 200x200
// ============================================================
const GRAIN = 128;
{
  const rnd = mulberry32(4711);
  const px = Buffer.alloc(GRAIN * GRAIN * 4);
  // зерно считаем с размытием в 3x3: отдельные крупинки не выделяются,
  // получается ровная мелкая крупа, как на фотографии бумаги
  const raw = new Float32Array(GRAIN * GRAIN);
  for (let i = 0; i < raw.length; i++) raw[i] = rnd();

  for (let y = 0; y < GRAIN; y++) {
    for (let x = 0; x < GRAIN; x++) {
      let sum = 0;
      let n = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const sx = (x + dx + GRAIN) % GRAIN;
          const sy = (y + dy + GRAIN) % GRAIN;
          sum += raw[sy * GRAIN + sx];
          n++;
        }
      }
      const v = sum / n; // 0..1, сглаженное
      const o = (y * GRAIN + x) * 4;
      // тёплые тёмные крупинки, прозрачность 0-9 (в среднем ~3)
      px[o] = 122;
      px[o + 1] = 106;
      px[o + 2] = 94;
      px[o + 3] = Math.round(v * 12);
    }
  }
  mkdirSync(IMG, { recursive: true });
  writePng(resolve(IMG, "grain.png"), GRAIN, px);
}

// ============================================================
// 2. мягкие пятна света - 1000x1000, не тайлится
// ============================================================
const BLOBS = 1000;
{
  // пятна: x, y в долях, радиус, сила (0..1), светлые или тёплые тени
  const spots = [
    { x: 0.06, y: 0.05, r: 0.62, k: 1.0, light: true },
    { x: 0.95, y: 0.1, r: 0.5, k: 0.8, light: true },
    { x: 0.9, y: 0.95, r: 0.55, k: 0.9, light: true },
    { x: 0.1, y: 0.92, r: 0.42, k: 0.6, light: true },
    { x: 0.5, y: 0.42, r: 0.7, k: 0.35, light: true },
    { x: 0.28, y: 0.62, r: 0.38, k: 0.5, light: false },
    { x: 0.72, y: 0.3, r: 0.3, k: 0.45, light: false },
  ];

  const px = Buffer.alloc(BLOBS * BLOBS * 4);
  for (let y = 0; y < BLOBS; y++) {
    for (let x = 0; x < BLOBS; x++) {
      const u = x / BLOBS;
      const v = y / BLOBS;
      let light = 0;
      let dark = 0;
      for (const s of spots) {
        // расстояние с учётом того, что пятно «сплющено» по краю
        const dx = (u - s.x) / s.r;
        const dy = (v - s.y) / s.r;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d >= 1) continue;
        // мягкое затухание: плавно, без заметной границы
        const f = Math.pow(1 - d, 2.2);
        if (s.light) light += f * s.k;
        else dark += f * s.k;
      }
      const o = (y * BLOBS + x) * 4;
      if (light > dark) {
        px[o] = 255;
        px[o + 1] = 254;
        px[o + 2] = 252;
        px[o + 3] = Math.min(44, Math.round(light * 30));
      } else {
        px[o] = 152;
        px[o + 1] = 130;
        px[o + 2] = 114;
        px[o + 3] = Math.min(26, Math.round(dark * 20));
      }
    }
  }
  writePng(resolve(IMG, "blobs.png"), BLOBS, px);
}
