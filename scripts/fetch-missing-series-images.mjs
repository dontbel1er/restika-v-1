/**
 * Докачивание фотографий серий, у которых нет своего снимка.
 *
 * Часть серий на старом сайте показана без картинки - берём тогда
 * фотографию товара этой серии (реальное изображение с сайта).
 *
 * Запуск: node scripts/fetch-missing-series-images.mjs
 */
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const IMG_DIR = resolve(ROOT, "public/img/series");

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
const API = "https://restikapro.ru/wp-json/wc/store/v1";

const { CATALOG } = await import(
  "file://" + resolve(ROOT, "src/catalog-data.js").replace(/\\/g, "/")
);

async function download(url, file) {
  if (existsSync(file)) return true;
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (!res.ok) return false;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 1000) return false;
    writeFileSync(file, buf);
    return true;
  } catch {
    return false;
  }
}

/** Фото товара серии (первое доступное). */
async function productImage(seriesId) {
  try {
    const res = await fetch(`${API}/products?category=${seriesId}&per_page=3`, {
      headers: { "User-Agent": UA, Accept: "application/json" },
    });
    if (!res.ok) return null;
    const list = await res.json();
    for (const p of list) {
      const src = p.images?.[0]?.src;
      if (src) return src;
    }
  } catch {
    /* нет товаров или сеть недоступна */
  }
  return null;
}

mkdirSync(IMG_DIR, { recursive: true });

let downloaded = 0;
let failed = 0;
let skipped = 0;

for (const cat of Object.values(CATALOG)) {
  for (const g of cat.groups) {
    for (const s of g.series) {
      const file = resolve(IMG_DIR, `${cat.slug}--${s.slug}.jpg`);
      if (existsSync(file)) {
        skipped++;
        continue;
      }
      const url = await productImage(s.id);
      if (!url) {
        failed++;
        continue;
      }
      if (await download(url, file)) {
        downloaded++;
      } else {
        failed++;
      }
      // пауза, чтобы не долбить API
      await new Promise((r) => setTimeout(r, 120));
    }
  }
}

console.log(`скачано: ${downloaded}, уже было: ${skipped}, без фото: ${failed}`);
