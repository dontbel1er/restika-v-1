/**
 * Генератор текстуры «мятой бумаги».
 *
 * Смятый лист складывается в грани: поверхность разбита на полигоны,
 * разделённые острыми рёбрами. Поэтому основа текстуры - сетка
 * Вороного (её рёбра F2-F1 дают линии сгибов), поверх доменное
 * искажение, чтобы грани не были правильными. Дальше считаем рельеф
 * по градиенту высот и подсвечиваем направленным светом.
 *
 * Текстура сохраняется с прозрачностью: тени складок - тёплые
 * полупрозрачные пиксели. Поэтому её можно накладывать на любой фон
 * (кремовый или белый) обычным background-image, не меняя его цвет.
 *
 * Шум и сетка периодические, поэтому текстура бесшовная и её можно тайлить.
 *
 * Запуск: node scripts/gen-paper-texture.mjs
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, "../public/img/paper-texture.png");

const SIZE = 600; // сторона текстуры, px
const CELLS = 14; // число граней по стороне
const JITTER = 0.42; // разброс точек внутри ячейки
const WARP = 0.16; // сила доменного искажения
const RELIEF = 6; // высота рельефа
const AMBIENT = 0.62; // рассеянный свет: меньше - глубже тени
const LIGHT = [-0.5, -0.6, 0.62];
const SHADOW = [74, 58, 50]; // тёплый цвет тени
const MAX_ALPHA = 30; // максимальная непрозрачность тени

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
const rnd = mulberry32(20261208);

// ---------- периодический value noise (для искажения и волокон) ----------
const NOISE_OCT = 5;
const tables = [];
for (let o = 0; o < NOISE_OCT; o++) {
  const cells = 4 * 2 ** o;
  const table = new Float32Array(cells * cells);
  for (let i = 0; i < table.length; i++) table[i] = rnd();
  tables.push({ cells, table });
}

const smooth = (t) => t * t * (3 - 2 * t);

function noiseAt(x, y, octave) {
  const { cells, table } = tables[octave];
  const fx = x * cells;
  const fy = y * cells;
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const tx = smooth(fx - x0);
  const ty = smooth(fy - y0);
  const i0 = ((x0 % cells) + cells) % cells;
  const j0 = ((y0 % cells) + cells) % cells;
  const i1 = (i0 + 1) % cells;
  const j1 = (j0 + 1) % cells;
  const a = table[j0 * cells + i0];
  const b = table[j0 * cells + i1];
  const c = table[j1 * cells + i0];
  const d = table[j1 * cells + i1];
  return (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty;
}

function fbm(x, y, octaves) {
  let sum = 0;
  let amp = 1;
  let norm = 0;
  for (let o = 0; o < octaves; o++) {
    sum += noiseAt(x, y, o) * amp;
    norm += amp;
    amp *= 0.5;
  }
  return sum / norm;
}

// ---------- точки Вороного (периодические) ----------
const pts = [];
for (let cy = 0; cy < CELLS; cy++) {
  for (let cx = 0; cx < CELLS; cx++) {
    pts.push({
      x: cx + 0.5 + (rnd() - 0.5) * 2 * JITTER,
      y: cy + 0.5 + (rnd() - 0.5) * 2 * JITTER,
    });
  }
}

// расстояния до двух ближайших точек с учётом периодичности
function voronoi(u, v) {
  const cu = u * CELLS;
  const cv = v * CELLS;
  const ci = Math.floor(cu);
  const cj = Math.floor(cv);
  let f1 = Infinity;
  let f2 = Infinity;
  for (let dj = -1; dj <= 1; dj++) {
    for (let di = -1; di <= 1; di++) {
      const gi = ((ci + di) % CELLS + CELLS) % CELLS;
      const gj = ((cj + dj) % CELLS + CELLS) % CELLS;
      const p = pts[gj * CELLS + gi];
      const px = p.x + (ci + di - gi);
      const py = p.y + (cj + dj - gj);
      const dx = cu - px;
      const dy = cv - py;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < f1) {
        f2 = f1;
        f1 = d;
      } else if (d < f2) {
        f2 = d;
      }
    }
  }
  return f2 - f1; // 0 на рёбрах, больше внутри грани
}

// ---------- карта высот ----------
const height = new Float32Array(SIZE * SIZE);
for (let y = 0; y < SIZE; y++) {
  for (let x = 0; x < SIZE; x++) {
    const u = x / SIZE;
    const v = y / SIZE;
    // доменное искажение: грани становятся неровными
    const wx = (fbm(u + 0.13, v + 0.71, 3) - 0.5) * WARP;
    const wy = (fbm(u + 0.57, v + 0.29, 3) - 0.5) * WARP;
    const edge = voronoi(u + wx, v + wy);
    // рёбра: узкая глубокая складка
    const crease = 1 - Math.exp(-edge * 9);
    // высота грани: пологая поверхность с лёгким перекосом
    let h = Math.pow(crease, 0.72);
    // мелкие волокна бумаги поверх (целые частоты - чтобы текстура была бесшовной)
    h += (fbm(u * 3, v * 3, 4) - 0.5) * 0.1;
    // лёгкая «мятость» - общий наклон внутри грани
    h += (fbm(u * 2 + 0.3, v * 2 + 0.7, 2) - 0.5) * 0.3;
    height[y * SIZE + x] = h;
  }
}

// нормируем
let hMin = Infinity;
let hMax = -Infinity;
for (const h of height) {
  if (h < hMin) hMin = h;
  if (h > hMax) hMax = h;
}
const hRange = hMax - hMin || 1;
for (let i = 0; i < height.length; i++) height[i] = (height[i] - hMin) / hRange;

// ---------- подсветка ----------
const [lx, ly, lz] = LIGHT;
const len = Math.hypot(lx, ly, lz);
const Lx = lx / len;
const Ly = ly / len;
const Lz = lz / len;

const pixels = Buffer.alloc(SIZE * SIZE * 4);

for (let y = 0; y < SIZE; y++) {
  for (let x = 0; x < SIZE; x++) {
    const i = y * SIZE + x;
    const xm = (x - 1 + SIZE) % SIZE;
    const xp = (x + 1) % SIZE;
    const ym = (y - 1 + SIZE) % SIZE;
    const yp = (y + 1) % SIZE;

    const dx = (height[y * SIZE + xp] - height[y * SIZE + xm]) * RELIEF;
    const dy = (height[yp * SIZE + x] - height[ym * SIZE + x]) * RELIEF;
    const inv = 1 / Math.sqrt(dx * dx + dy * dy + 1);
    const nx = -dx * inv;
    const ny = -dy * inv;
    const nz = inv;

    const diffuse = Math.max(0, nx * Lx + ny * Ly + nz * Lz);
    const shade = AMBIENT + (1 - AMBIENT) * diffuse;

    // блик на рёбрах
    const hx = Lx - nx * Lz;
    const hy = Ly - ny * Lz;
    const hz = nz;
    const hl = Math.hypot(hx, hy, hz) || 1;
    const spec = Math.pow(Math.max(0, (hx * nx + hy * ny + hz * nz) / hl), 14) * 0.4;

    // яркость: 1 - свет, 0 - глубокая тень
    const lum = Math.min(1, Math.max(0, shade + spec));
    // тень тем сильнее, чем темнее участок
    const alpha = Math.round((1 - lum) * MAX_ALPHA);

    const o = i * 4;
    pixels[o] = SHADOW[0];
    pixels[o + 1] = SHADOW[1];
    pixels[o + 2] = SHADOW[2];
    pixels[o + 3] = alpha;
  }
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

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(SIZE, 0);
ihdr.writeUInt32BE(SIZE, 4);
ihdr[8] = 8; // бит на канал
ihdr[9] = 6; // RGBA

const raw = Buffer.alloc((SIZE * 4 + 1) * SIZE);
for (let y = 0; y < SIZE; y++) {
  raw[y * (SIZE * 4 + 1)] = 0; // фильтр None
  pixels.copy(raw, y * (SIZE * 4 + 1) + 1, y * SIZE * 4, (y + 1) * SIZE * 4);
}

const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, png);
console.log(`ok: ${OUT} (${SIZE}x${SIZE}, ${(png.length / 1024).toFixed(0)} КБ)`);
