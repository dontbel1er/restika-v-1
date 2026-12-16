/**
 * Сбор метаданных страниц проектов портфолио.
 *
 * Для каждого проекта с restochef.ru/portfolio/ забираем:
 *   - описание проекта (левая колонка);
 *   - «Сфера» (тип кухни) и «Карта» (координаты);
 *   - фотографии фотогалереи;
 *   - вкладки товаров с количеством.
 *
 * Запуск: node scripts/fetch-portfolio-projects.mjs
 */
import { writeFileSync, readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const BASE = "https://restochef.ru";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

const list = JSON.parse(readFileSync(resolve(ROOT, "data/portfolio.json"), "utf8"));

const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&laquo;/g, "«")
    .replace(/&raquo;/g, "»")
    .replace(/&ndash;/g, "–")
    .replace(/&mdash;/g, "—")
    .replace(/&#8212;/g, "—")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

async function getHtml(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) return null;
  return res.text();
}

/** Галерея: список фото из data-additional_items. */
function parseGallery(html) {
  const m = html.match(/data-additional_items='(\[[\s\S]*?\])'/);
  if (!m) return [];
  try {
    const items = JSON.parse(m[1]);
    return items.map((i) => i.thumb || i.src).filter(Boolean);
  } catch {
    return [];
  }
}

/** Товары: вкладки разделов с количеством. */
function parseGoodsTabs(html) {
  const out = [];
  const re =
    /<span>([^<]+)<\/span>\s*<span class="element-count-section">(\d+)<\/span>/g;
  let m;
  while ((m = re.exec(html))) {
    out.push({ name: decode(m[1]), count: Number(m[2]) });
  }
  return out;
}

const projects = [];
let page = 0;

for (const item of list.items) {
  const url = BASE + item.url;
  const html = await getHtml(url);
  page++;
  if (!html) {
    console.log(`${page}: не загрузился ${item.url}`);
    projects.push({ ...item, error: true });
    continue;
  }

  // описание проекта
  const desc = html.match(/<div class="task darken ">([\s\S]*?)<\/div>/);
  // «Сфера» и «Карта» из блока properties
  const props = [...html.matchAll(/<div class="title-prop[^"]*">([^<]+)<\/div>\s*<div class="value darken">([\s\S]*?)<\/div>/g)];
  const propMap = {};
  for (const p of props) {
    propMap[decode(p[1]).toLowerCase()] = decode(p[2]);
  }

  const gallery = parseGallery(html);
  const goods = parseGoodsTabs(html);

  projects.push({
    ...item,
    description: desc ? decode(desc[1]) : "",
    sphere: propMap["сфера"] || "",
    coords: propMap["карта"] || "",
    gallery,
    goods,
  });

  console.log(
    `${page}: ${item.title.slice(0, 34).padEnd(36)} фото: ${String(gallery.length).padStart(2)} | вкладок товаров: ${goods.length} | сфера: ${propMap["сфера"] || "-"}`,
  );

  await new Promise((r) => setTimeout(r, 120));
}

writeFileSync(
  resolve(ROOT, "data/portfolio-projects.json"),
  JSON.stringify(projects, null, 2),
  "utf8",
);
console.log(`\nok: data/portfolio-projects.json (${projects.length} проектов)`);
