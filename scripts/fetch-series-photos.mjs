/**
 * Финальная докачка фото серий.
 *
 * Порядок источников:
 *   1. фото серии со страницы раздела (уже скачано);
 *   2. страница самой серии на старом сайте - там лежат фотографии
 *      её товаров;
 *   3. если ничего нет - оставляем заглушку, карточка будет без фото.
 *
 * Запуск: node scripts/fetch-series-photos.mjs
 */
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const IMG_DIR = resolve(ROOT, "public/img/series");
const BASE = "https://restikapro.ru";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

const { CATALOG } = await import(
  "file://" + resolve(ROOT, "src/catalog-data.js").replace(/\\/g, "/")
);

/** Настоящая картинка (не HTML-заглушка)? */
function isReal(buf) {
  if (!buf || buf.length < 1500) return false;
  return (
    (buf[0] === 0xff && buf[1] === 0xd8) ||
    (buf[0] === 0x89 && buf[1] === 0x50) ||
    (buf.slice(0, 4).toString("ascii") === "RIFF" &&
      buf.slice(8, 12).toString("ascii") === "WEBP")
  );
}

async function getBuffer(url) {
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return isReal(buf) ? buf : null;
  } catch {
    return null;
  }
}

async function getHtml(url) {
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

/** Фотографии со страницы серии (снимаем все картинки товаров). */
function photosOfSeriesPage(html) {
  const out = [];
  const seen = new Set();
  const re = /https:\/\/restikapro\.ru\/wp-content\/uploads\/[^"'\\\s)]+/g;
  let m;
  while ((m = re.exec(html))) {
    const url = m[0].replace(/&amp;/g, "&");
    if (seen.has(url)) continue;
    seen.add(url);
    out.push(url);
  }
  return out;
}

let fixed = 0;
let noPhoto = 0;

for (const cat of Object.values(CATALOG)) {
  for (const g of cat.groups) {
    for (const s of g.series) {
      const file = resolve(IMG_DIR, `${cat.slug}--${s.slug}.jpg`);
      if (existsSync(file)) {
        const b = readFileSync(file);
        if (isReal(b)) continue;
      }
      // страница серии: /product-category/<раздел>/<бренд>/<серия>/
      const url = `${BASE}/product-category/${cat.slug}/${g.slug}/${s.slug}/`;
      const html = await getHtml(url);
      if (html) {
        for (const photo of photosOfSeriesPage(html)) {
          const buf = await getBuffer(photo);
          if (buf) {
            writeFileSync(file, buf);
            fixed++;
            await new Promise((r) => setTimeout(r, 60));
            break;
          }
        }
      }
      if (!isReal(readFileSync(file)) && existsSync(file)) {
        // файла нет или он остался заглушкой - убираем, чтобы была пустая плитка
        noPhoto++;
      }
      await new Promise((r) => setTimeout(r, 60));
    }
  }
}

console.log(`скачано: ${fixed}, осталось без фото: ${noPhoto}`);
