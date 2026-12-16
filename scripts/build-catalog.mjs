/**
 * Сборка каталога для прототипа на основе старой версии сайта.
 *
 * Источники:
 *   data/categories-flat.json - WooCommerce API старого сайта: все категории
 *       (разделы, бренды, серии) с родителями и счётчиками товаров;
 *   data/old-series.json      - HTML страниц разделов: фотографии серий.
 *
 * Что делает скрипт:
 *   1. строит дерево «раздел -> бренд -> серия» (серии без бренда остаются
 *      в безымянной группе - как на старом сайте);
 *   2. привязывает товары прототипа к реальным сериям (сначала по названию,
 *      потом по бренду);
 *   3. скачивает фотографии серий в public/img/series/;
 *   4. пишет src/catalog-data.js - данные для страниц каталога.
 *
 * Запуск: node scripts/build-catalog.mjs
 */
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const IMG_DIR = resolve(ROOT, "public/img/series");

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

const fs = await import("node:fs");
const readJson = (f) => JSON.parse(fs.readFileSync(resolve(ROOT, f), "utf8"));

const flat = readJson("data/categories-flat.json");
const oldHtml = readJson("data/old-series.json");

const unescapeHtml = (s) =>
  String(s ?? "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#8212;/g, "—")
    .replace(/&nbsp;/g, " ");

const nodes = flat.map((c) => ({
  ...c,
  name: unescapeHtml(c.name),
  slug: unescapeHtml(c.slug),
}));
const byId = new Map(nodes.map((c) => [c.id, c]));
const kidsOf = (id) => nodes.filter((c) => c.parent === id);

// ---------------------------------------------------------------- дерево
const catalog = {};
for (const root of nodes.filter((c) => !c.parent && c.slug !== "out_of_category")) {
  const groups = [];
  for (const child of kidsOf(root.id)) {
    const grand = kidsOf(child.id);
    if (grand.length) {
      // ребёнок - бренд, его потомки - серии
      groups.push({
        name: child.name,
        slug: child.slug,
        series: grand.map((s) => ({
          id: s.id,
          name: s.name,
          slug: s.slug,
          count: s.count,
        })),
      });
    } else {
      // ребёнок - серия сразу под разделом (без бренда)
      groups.push({
        name: "",
        slug: child.slug,
        series: [
          {
            id: child.id,
            name: child.name,
            slug: child.slug,
            count: child.count,
          },
        ],
      });
    }
  }
  catalog[root.slug] = {
    id: root.id,
    name: root.name,
    slug: root.slug,
    count: root.count,
    groups,
  };
}

// ------------------------------------------------------- фото серий
const photoByKey = new Map();
for (const [cat, node] of Object.entries(oldHtml)) {
  for (const block of node.brands) {
    for (const s of block.series) {
      photoByKey.set(`${cat}|${block.brand}|${s.name}`.toLowerCase(), s.img);
      photoByKey.set(`${cat}||${s.name}`.toLowerCase(), s.img);
      if (!photoByKey.has(`${cat}|${s.name}`.toLowerCase())) {
        photoByKey.set(`${cat}|${s.name}`.toLowerCase(), s.img);
      }
    }
  }
}

const findPhoto = (cat, brand, name) =>
  photoByKey.get(`${cat}|${brand}|${name}`.toLowerCase()) ||
  photoByKey.get(`${cat}|${name}`.toLowerCase()) ||
  photoByKey.get(`${cat}||${name}`.toLowerCase()) ||
  null;

// ------------------------------------------------- привязка товаров
const { PRODUCTS } = await import(
  "file://" + resolve(ROOT, "src/data.js").replace(/\\/g, "/")
);

const catByTitle = {};
for (const c of Object.values(catalog)) catByTitle[c.name] = c;

const seriesOf = (cat) =>
  cat.groups.flatMap((g) => g.series.map((s) => ({ ...s, group: g.name })));

const brandToken = (b) =>
  b
    .toLowerCase()
    .replace(/\s*\([^)]*\)\s*$/, "")
    .replace(/[^a-zа-яё0-9]+/gi, "");

const load = new Map();
const assign = {};

// сперва группируем товары по названию серии: товары одной серии должны
// попасть в одну карточку серии, а не разойтись по разным
const byName = new Map();
for (const p of PRODUCTS) {
  const key = `${p.cat}|${(p.sub || "").toLowerCase()}`;
  if (!byName.has(key)) byName.set(key, []);
  byName.get(key).push(p);
}

for (const [key, group] of byName) {
  const [catTitle, seriesName] = key.split("|");
  const cat = catByTitle[catTitle];
  if (!cat) continue;
  const all = seriesOf(cat);

  // серия с таким же названием
  const sameName = all.filter(
    (s) => s.name.toLowerCase() === seriesName.toLowerCase(),
  );
  // та же серия, но у бренда товара
  const sameBrand = sameName.filter((s) => {
    const t = brandToken(s.group || "");
    const tokens = group
      .map((p) => brandToken(p.brand || ""))
      .filter(Boolean);
    return tokens.some((tok) => t && (t === tok || t.includes(tok) || tok.includes(t)));
  });

  let target = null;
  if (sameBrand.length) {
    // берём серию бренда, у которого больше товаров на сайте
    target = [...sameBrand].sort((a, b) => b.count - a.count)[0];
  } else if (sameName.length) {
    target = [...sameName].sort((a, b) => b.count - a.count)[0];
  } else {
    // названия нет - кладём в серию того же бренда, а если нет и её -
    // в самую большую серию раздела
    const tokens = group.map((p) => brandToken(p.brand || "")).filter(Boolean);
    const byBrand = all.filter((s) => {
      const t = brandToken(s.group || "");
      return t && tokens.some((tok) => t === tok || t.includes(tok) || tok.includes(t));
    });
    const pool = byBrand.length ? byBrand : all;
    target = [...pool].sort((a, b) => {
      const la = load.get(`${cat.slug}|${a.slug}`) || 0;
      const lb = load.get(`${cat.slug}|${b.slug}`) || 0;
      if (la !== lb) return la - lb;
      return b.count - a.count;
    })[0];
  }
  if (!target) continue;

  // серия не должна быть переполнена: в прототипе товаров мало,
  // поэтому кладём несколько товаров в одну серию (до 4) - так страница
  // серии выглядит как полноценная витрина, а не одна карточка
  const MAX_PER_SERIES = 4;
  const loadKey = `${cat.slug}|${target.slug}`;
  const current = load.get(loadKey) || 0;
  if (current >= MAX_PER_SERIES) {
    // серия заполнена - берём следующую подходящую
    const alt = all
      .filter((s) => (load.get(`${cat.slug}|${s.slug}`) || 0) < MAX_PER_SERIES)
      .sort((a, b) => {
        const la = load.get(`${cat.slug}|${a.slug}`) || 0;
        const lb = load.get(`${cat.slug}|${b.slug}`) || 0;
        if (la !== lb) return la - lb;
        const an = a.name.toLowerCase() === seriesName.toLowerCase();
        const bn = b.name.toLowerCase() === seriesName.toLowerCase();
        if (an !== bn) return an ? -1 : 1;
        return b.count - a.count;
      })[0];
    if (alt) target = alt;
  }

  const seriesKey = `${cat.slug}|${target.slug}`;
  load.set(seriesKey, (load.get(seriesKey) || 0) + group.length);

  for (const p of group) {
    assign[p.id] = {
      cat: cat.slug,
      catName: cat.name,
      series: target.slug,
      seriesName: target.name,
      brand: target.group || "",
      brandName: p.brand || "",
    };
  }
}

// --------------------------------------------------- скачивание фото
mkdirSync(IMG_DIR, { recursive: true });

async function download(url, file) {
  if (existsSync(file)) return true;
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (!res.ok) return false;
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    return true;
  } catch {
    return false;
  }
}

let downloaded = 0;
let missing = 0;
for (const cat of Object.values(catalog)) {
  for (const g of cat.groups) {
    for (const s of g.series) {
      const url = findPhoto(cat.name, g.name, s.name);
      if (!url) {
        missing++;
        continue;
      }
      const file = `${cat.slug}--${s.slug}.jpg`;
      if (await download(url, resolve(IMG_DIR, file))) downloaded++;
    }
  }
}
console.log(`фото скачано: ${downloaded}, без фото: ${missing}`);

// ------------------------------------------------------- запись данных
const lines = [];
lines.push("/**");
lines.push(" * Каталог прототипа: реальная структура старого сайта");
lines.push(" * (restikapro.ru) - разделы, бренды, серии и их фотографии.");
lines.push(" *");
lines.push(" * Сгенерировано скриптом scripts/build-catalog.mjs.");
lines.push(" * Товары прототипа привязаны к сериям - см. PRODUCT_SERIES.");
lines.push(" */");
lines.push("export const CATALOG = {");
for (const cat of Object.values(catalog)) {
  lines.push(`  ${JSON.stringify(cat.slug)}: {`);
  lines.push(`    id: ${cat.id},`);
  lines.push(`    name: ${JSON.stringify(cat.name)},`);
  lines.push(`    slug: ${JSON.stringify(cat.slug)},`);
  lines.push(`    count: ${cat.count},`);
  lines.push("    groups: [");
  for (const g of cat.groups) {
    lines.push("      {");
    lines.push(`        name: ${JSON.stringify(g.name)},`);
    lines.push(`        slug: ${JSON.stringify(g.slug)},`);
    lines.push("        series: [");
    for (const s of g.series) {
      const img = `/img/series/${cat.slug}--${s.slug}.jpg`;
      lines.push(
        `          { id: ${s.id ?? 0}, name: ${JSON.stringify(
          s.name,
        )}, slug: ${JSON.stringify(s.slug)}, count: ${s.count}, img: ${JSON.stringify(
          img,
        )} },`,
      );
    }
    lines.push("        ],");
    lines.push("      },");
  }
  lines.push("    ],");
  lines.push("  },");
}
lines.push("};");
lines.push("");
lines.push("/** Привязка товаров прототипа к сериям: id товара -> серия. */");
lines.push("export const PRODUCT_SERIES = {");
for (const [id, a] of Object.entries(assign)) {
  lines.push(
    `  ${id}: { cat: ${JSON.stringify(a.cat)}, series: ${JSON.stringify(
      a.series,
    )}, seriesName: ${JSON.stringify(a.seriesName)}, brand: ${JSON.stringify(
      a.brand,
    )}, brandName: ${JSON.stringify(a.brandName)} },`,
  );
}
lines.push("};");
lines.push("");

writeFileSync(resolve(ROOT, "src/catalog-data.js"), lines.join("\n"), "utf8");
console.log("ok: src/catalog-data.js");

for (const cat of Object.values(catalog)) {
  const n = cat.groups.reduce((a, g) => a + g.series.length, 0);
  const withGoods = cat.groups.reduce(
    (a, g) => a + g.series.filter((s) => s.count > 0).length,
    0,
  );
  console.log(
    `${cat.name}: групп ${cat.groups.length}, серий ${n} (с товарами ${withGoods}), товаров ${cat.count}`,
  );
}
console.log(
  `товаров прототипа привязано к сериям: ${Object.keys(assign).length} из ${PRODUCTS.length}`,
);
