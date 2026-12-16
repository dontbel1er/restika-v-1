/**
 * Замена фото-заглушек на реальные снимки товаров.
 *
 * Часть серий на старом сайте отдаёт вместо фотографии SVG-заглушку
 * (плашка с логотипом). Для таких серий берём фотографию товара.
 *
 * Запуск: node scripts/fix-series-images.mjs
 */
import { writeFileSync, readFileSync, existsSync } from "node:fs";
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

/** Настоящая фотография или заглушка? */
function isRealImage(file) {
  if (!existsSync(file)) return false;
  const b = readFileSync(file);
  if (b.length < 1500) return false;
  // JPEG: FF D8, PNG: 89 50, WEBP: RIFF....WEBP
  const isJpeg = b[0] === 0xff && b[1] === 0xd8;
  const isPng = b[0] === 0x89 && b[1] === 0x50;
  const isWebp =
    b.slice(0, 4).toString("ascii") === "RIFF" &&
    b.slice(8, 12).toString("ascii") === "WEBP";
  return isJpeg || isPng || isWebp;
}

async function productImage(seriesId) {
  try {
    const res = await fetch(`${API}/products?category=${seriesId}&per_page=5`, {
      headers: { "User-Agent": UA, Accept: "application/json" },
    });
    if (!res.ok) return null;
    const list = await res.json();
    for (const p of list) {
      const src = p.images?.[0]?.src;
      if (!src) continue;
      const res2 = await fetch(src, { headers: { "User-Agent": UA } });
      if (!res2.ok) continue;
      const buf = Buffer.from(await res2.arrayBuffer());
      // проверяем, что это действительно картинка
      const ok =
        (buf[0] === 0xff && buf[1] === 0xd8) ||
        (buf[0] === 0x89 && buf[1] === 0x50) ||
        (buf.slice(0, 4).toString("ascii") === "RIFF" &&
          buf.slice(8, 12).toString("ascii") === "WEBP");
      if (ok) return buf;
    }
  } catch {
    /* сеть недоступна */
  }
  return null;
}

let fixed = 0;
let left = 0;

for (const cat of Object.values(CATALOG)) {
  for (const g of cat.groups) {
    for (const s of g.series) {
      const file = resolve(IMG_DIR, `${cat.slug}--${s.slug}.jpg`);
      if (isRealImage(file)) continue;
      const buf = await productImage(s.id);
      if (buf) {
        writeFileSync(file, buf);
        fixed++;
        await new Promise((r) => setTimeout(r, 100));
      } else {
        left++;
      }
    }
  }
}

console.log(`заменено: ${fixed}, осталось заглушек: ${left}`);
