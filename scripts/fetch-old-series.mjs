/**
 * Сбор данных серий со старой версии сайта (restikapro.ru).
 *
 * На странице категории старый сайт показывает блоки по брендам, в каждом -
 * карточки серий (фото + название) со ссылкой на страницу серии.
 *
 * Запуск: node scripts/fetch-old-series.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, "../data");

const CATS = [
  ["Столовые приборы", "stolovye-pribory"],
  ["Фарфор и керамическая посуда", "farfor-i-keramicheskaya-posuda"],
  ["Барное и ресторанное стекло", "barnoe-i-restorannoe-steklo"],
  ["Предметы сервировки", "predmety-servirovki"],
  ["Барный инвентарь", "barnyj-inventar"],
  ["Кухонный инвентарь", "kuhonnyj-inventar"],
];

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#8212;/g, "—")
    .replace(/&#038;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#8211;/g, "–");

async function fetchCat(slug) {
  const url = `https://restikapro.ru/product-category/${slug}/`;
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${slug}: ${res.status}`);
  return res.text();
}

/**
 * Разбор страницы: блоки брендов, в каждом карточки серий.
 * У части категорий заголовка бренда нет - тогда все карточки идут одним блоком.
 */
function parseBrands(html) {
  const out = [];
  const chunks = html.split(/<div class="brand-section">/).slice(1);
  for (const chunk of chunks) {
    const head = chunk.match(/<h3 class="heading-3">([^<]+)<\/h3>/);
    const brand = head ? decode(head[1]).trim() : "";
    const series = [];
    const re =
      /<a href="([^"]+)"[^>]*class="link-card[^"]*"[^>]*>\s*<div class="style-1" style="background-image:\s*url\(([^)]+)\)[^"]*"><\/div>\s*<h3 class="heading-3 title-product">([^<]+)<\/h3>/g;
    let m;
    while ((m = re.exec(chunk))) {
      series.push({
        name: decode(m[3]).trim(),
        url: m[1],
        img: m[2].trim(),
      });
    }
    if (series.length) out.push({ brand, series });
  }
  return out;
}

const result = {};
for (const [title, slug] of CATS) {
  process.stdout.write(`${title}... `);
  try {
    const html = await fetchCat(slug);
    const brands = parseBrands(html);
    result[title] = { slug, brands };
    const total = brands.reduce((n, b) => n + b.series.length, 0);
    console.log(
      `блоков ${brands.length}, серий ${total}${
        brands.some((b) => !b.brand) ? " (без названий брендов)" : ""
      }`,
    );
  } catch (e) {
    console.log("ошибка:", e.message);
    result[title] = { slug, brands: [], error: e.message };
  }
}

mkdirSync(OUT, { recursive: true });
writeFileSync(
  resolve(OUT, "old-series.json"),
  JSON.stringify(result, null, 2),
  "utf8",
);
console.log("ok: data/old-series.json");
