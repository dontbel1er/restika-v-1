/**
 * Плоский список категорий старого сайта (restikapro.ru) через API.
 * Каждая запись: id, название, slug, родитель, число товаров.
 *
 * Запуск: node scripts/fetch-categories-flat.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, "../data");

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
const API = "https://restikapro.ru/wp-json/wc/store/v1";

const all = [];
for (let page = 1; ; page++) {
  const res = await fetch(`${API}/products/categories?per_page=100&page=${page}`, {
    headers: { "User-Agent": UA, Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`${res.status}`);
  const chunk = await res.json();
  all.push(...chunk);
  if (chunk.length < 100) break;
  process.stdout.write(".");
}
console.log(`\nкатегорий: ${all.length}`);

mkdirSync(OUT, { recursive: true });
writeFileSync(
  resolve(OUT, "categories-flat.json"),
  JSON.stringify(
    all.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      parent: c.parent,
      count: c.count,
    })),
    null,
    2,
  ),
  "utf8",
);
console.log("ok: data/categories-flat.json");
