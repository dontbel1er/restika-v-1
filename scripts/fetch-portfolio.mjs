/**
 * Сбор данных портфолио со страницы restochef.ru/portfolio/.
 *
 * На образце у портфолио есть:
 *   - вкладки-фильтры по типу заведения (Отель, Бар, Фьюжн...);
 *   - карточки проектов: фото на всю плитку, поверх - тип заведения
 *     мелким шрифтом и название крупно.
 *
 * Запуск: node scripts/fetch-portfolio.mjs
 */
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const IMG_DIR = resolve(ROOT, "public/img/portfolio");

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
const BASE = "https://restochef.ru";

const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&laquo;/g, "«")
    .replace(/&raquo;/g, "»")
    .replace(/&#8212;/g, "—")
    .trim();

async function getHtml(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
}

/** Вкладки-фильтры по типу заведения. */
function parseTabs(html) {
  const out = [];
  const re =
    /<a class="btn-inline black colored_theme_bg_before " href="([^"]*\/portfolio\/[^"]*)">([^<]+)<\/a>/g;
  let m;
  while ((m = re.exec(html))) {
    const name = decode(m[2]);
    if (!name || out.some((t) => t.name === name)) continue;
    out.push({ name, url: m[1] });
  }
  return out;
}

/** Карточки проектов: фото, тип заведения, название, ссылка. */
function parseItems(html) {
  const out = [];
  const blocks = html.split(/<div class="item-wrapper /).slice(1);
  for (const b of blocks) {
    const img = b.match(/data-src="(\/upload\/[^"]+)"/);
    const href = b.match(/<a href="(\/portfolio\/[^"]+)" class="full_bg_link">/);
    const section = b.match(/<div class="section muted font_upper">([^<]+)<\/div>/);
    const title = b.match(
      /<div class="title font_mlg">\s*<a[^>]*>([\s\S]*?)<\/a>/,
    );
    if (!img || !href || !title) continue;
    out.push({
      img: img[1],
      url: href[1],
      section: section ? decode(section[1]) : "",
      title: decode(title[1].replace(/<[^>]+>/g, "")),
    });
  }
  return out;
}

const items = [];
const seen = new Set();
let page = 1;

for (;;) {
  const url =
    page === 1 ? `${BASE}/portfolio/` : `${BASE}/portfolio/?PAGEN_1=${page}`;
  const html = await getHtml(url);
  const list = parseItems(html);
  let added = 0;
  for (const it of list) {
    if (seen.has(it.url)) continue;
    seen.add(it.url);
    items.push(it);
    added++;
  }
  console.log(`страница ${page}: найдено ${list.length}, новых ${added}`);
  if (added === 0 || page >= 4) break;
  page++;
}

const tabs = parseTabs(await getHtml(`${BASE}/portfolio/`));
console.log(`вкладок: ${tabs.length}`);

// ---------------- скачиваем фотографии ----------------
mkdirSync(IMG_DIR, { recursive: true });

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-zа-яё0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);

let downloaded = 0;
let failed = 0;

for (const [i, it] of items.entries()) {
  const file = `${String(i + 1).padStart(2, "0")}-${slugify(it.title)}.jpg`;
  const path = resolve(IMG_DIR, file);
  if (!existsSync(path)) {
    try {
      const res = await fetch(BASE + it.img, { headers: { "User-Agent": UA } });
      if (!res.ok) {
        failed++;
        continue;
      }
      const buf = Buffer.from(await res.arrayBuffer());
      const real =
        (buf[0] === 0xff && buf[1] === 0xd8) || (buf[0] === 0x89 && buf[1] === 0x50);
      if (!real) {
        failed++;
        continue;
      }
      writeFileSync(path, buf);
      downloaded++;
    } catch {
      failed++;
      continue;
    }
  }
  it.local = `/img/portfolio/${file}`;
}

// ---------------- сохраняем сырые данные ----------------
// Модуль для прототипа (src/portfolio-data.js) собирает отдельный
// скрипт build-portfolio-data.mjs: он переименовывает проекты и
// добавляет описания, поэтому этот скрипт пишет только исходники.
writeFileSync(
  resolve(ROOT, "data/portfolio.json"),
  JSON.stringify(
    {
      tabs: tabs.map((t) => ({
        name: t.name,
        url: t.url,
        slug: t.url.replace(/.*\/portfolio\//, "").replace(/\/$/, ""),
      })),
      items: items
        .filter((i) => i.local)
        .map((i) => ({
          title: i.title,
          section: i.section,
          url: i.url,
          slug: i.url.split("/").filter(Boolean).pop(),
          img: i.local,
        })),
    },
    null,
    2,
  ),
  "utf8",
);
console.log(
  `проектов: ${items.filter((i) => i.local).length} (фото скачано ${downloaded}, не получилось ${failed})`,
);
console.log("ok: data/portfolio.json");
