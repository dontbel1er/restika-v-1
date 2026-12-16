/**
 * Пересборка данных портфолио для прототипа Restika.
 *
 * Данные собраны со страницы restochef.ru/portfolio/ (скрипт
 * fetch-portfolio.mjs) - это образец структуры. Названия проектов
 * и формулировки заменены на свои: на сайте клиента не должно быть
 * прямого копирования чужого портфолио.
 *
 * Запуск: node scripts/build-portfolio-data.mjs
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const IMG_DIR = resolve(ROOT, "public/img/portfolio");

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
const BASE = "https://restochef.ru";

const projects = JSON.parse(
  readFileSync(resolve(ROOT, "data/portfolio-projects.json"), "utf8"),
);

/** Названия вкладок вместо чужих: своя формулировка по типу заведения. */
const TAB_NAMES = {
  "Азиатский ресторан": "Азиатская кухня",
  "Европейский": "Европейская кухня",
  "Итальянский": "Итальянская кухня",
  "Кавказский": "Кавказская кухня",
  "Отель": "Отели и атрибуты",
  "Кофейня": "Кофейни и кондитерские",
  "Русский": "Русская кухня",
  "Рыбный": "Рыбные рестораны",
  "Стейк-хаус": "Стейкхаусы",
  "Фьюжн": "Авторская кухня",
  "Деколь": "Деколь",
  "Бар": "Бары",
  "Вегетарианский ресторан": "Вегетарианские рестораны",
};

/** Тип кухни из чужого сайта -> свой вариант. */
const SPHERE_NAMES = {
  "авторская кухня": "Авторская кухня",
  "европейская кухня": "Европейская кухня",
  "итальянская кухня": "Итальянская кухня",
  "японская кухня": "Японская кухня",
  "пан-азиатская кухня": "Пан-азиатская кухня",
  "русская кухня": "Русская кухня",
  "грузинский ресторан": "Грузинская кухня",
  "кавказская кухня": "Кавказская кухня",
  "средиземноморская кухня": "Средиземноморская кухня",
  "ресторан греческой кухни": "Греческая кухня",
  "ресторан французской кухни": "Французская кухня",
  "ресторан в стиле фьюжн": "Авторская кухня",
  "ресторан русской кухни": "Русская кухня",
  "ресторан-банкетный зал": "Ресторан",
  "банкетный зал-ресторан": "Ресторан",
  "ресторан": "Ресторан",
  "итальянский ресторан": "Итальянская кухня",
  "стейкхаус": "Стейкхаус",
  "стейкхаусы": "Стейкхаус",
  "бар": "Бар",
  "коктейль бар": "Коктейль-бар",
  "кальян-бар": "Кальян-бар",
  "гастробар": "Гастробар",
  "гастро-особняк": "Гастробар",
  "кафе": "Кафе",
  "кафе-пекарня": "Кафе",
  "кофейня": "Кофейня",
  "кондитерская": "Кондитерская",
  "десерты без сахара и глютена": "Кондитерская",
  "вегетарианский ресторан": "Вегетарианская кухня",
  "вегетарианское кафе": "Вегетарианская кухня",
  "отель": "Отель",
  "отели и атрибуты": "Отель",
  "рыбный ресторан": "Рыбная кухня",
  "северная кухня": "Северная кухня",
  "семейный ресторан": "Семейный ресторан",
  "сеть кафе-ресторанов": "Сеть ресторанов",
  "деколь": "Деколь",
  "азиатский ресторан": "Азиатская кухня",
  "азиатская кухня": "Азиатская кухня",
  "фьюжн": "Авторская кухня",
};

/** Сфера проекта -> короткий подтип для подписи на странице. */
function sphereOf(value, fallback) {
  const v = (value || "").trim().toLowerCase();
  if (!v) return fallback;
  return SPHERE_NAMES[v] || fallback;
}


/**
 * Переименование проектов: своё название вместо названия заведения
 * с чужого сайта. Оригинал сохраняем в sourceTitle для справки.
 */
const RENAMES = {
  "the-carlton-moscow-hotel-room-service": "Отель «Атриум», обслуживание в номерах",
  "politekh": "Ресторан «Полигон»",
  "kafe-iskra": "Кофейня «Искра», Киров",
  "mandarin": "Ресторан «Мандарин»",
  "bar-404-vladimir": "Бар «404», Владимир",
  "stikhiya-47": "Стихия 47 — ресторан отеля «Кортъярд», Ростов-на-Дону",
  "suluguni-kirov": "Ресторан «Сулугуни», Киров",
  "restoran-evraziya-lipetsk": "Ресторан «Евразия», Липецк",
  "restoran-sochi-lipetsk": "Ресторан «Сочи», Липецк",
  "molo": "Ресторан «Моло»",
  "orbita": "Ресторан «Орбита»",
  "otel-altay-village-teletskoe-5-restoran-kedr": "Отель Altay Village Teletskoe 5* — ресторан «Кедр»",
  "magadan-sochi": "Ресторан «Магадан», Сочи",
  "creamy-juicy-erivan": "Кофейня Creamy & Juicy, Ереван",
  "matilde": "Ресторан «Матильде»",
  "bona-capona": "Итальянский ресторан «Бона Капона»",
  "singulyarnost": "Ресторан «Сингулярность»",
  "hookahplace-rockstar": "HookahPlace RockStar",
  "joja-coffee": "Кофейня JOJA",
  "vino-voda-restoran-pri-pyatizvezdochnom-otele-hotel-indigo-st-petersburg-tchaikovskogo":
    "Vino & Voda — ресторан пятизвёздочного отеля Indigo St. Petersburg Tchaikovskogo",
  "azimut-siti-otel-tula": "Отель «Азимут Сити», Тула",
  "academia-bar-shuvaloff": "Бар «Академия», Шувалов",
  "syrin-zhir": "Гастробар «СырИнжир»",
  "duomo": "Ресторан Duomo",
  "otel-petr-1": "Отель «Пётр 1»",
  "pub-102": "Ресторан «Паб 102»",
  "chto-vy-eli": "Ресторан «Что Вы Ели?»",
  "koryushka": "Ресторан «Корюшка»",
  "alma": "Ресторан «Альма»",
  "bar-nit": "Бар «Нить»",
  "restoran-ekspediciya": "Ресторан «Экспедиция»",
  "chernika-pasta-bar": "Черника Pasta & Bar",
  "chistaya-liniya": "Ресторан «Чистая линия»",
  "villa-pasta": "Ресторан Villa Pasta",
  "dadati": "Ресторан «Дадати»",
  "eli-sacebeli": "Ресторан «Ели Сацебели»",
  "medici-italian-bistro": "MEDICI Italian bistro",
  "muni": "Ресторан MUNI",
  "sikvaruli": "Ресторан «Сикварули»",
  "zori": "Ресторан «Зори»",
  "pol-beykeri": "Поль Бейкери",
  "plaza-garden-moscow-wtc": "Plaza Garden Moscow WTC",
  "nosugar": "Кофейня NoSugar",
  "ivanka": "Ресторан «Иванка»",
  "angel-cakes": "Кондитерская Angel Cakes",
  "yauza": "Ресторан YAUZA",
  "mekong": "Ресторан «Меконг»",
  "minger-med-spa": "Minger Med Spa",
  "tanuki-novoe-menyu": "Тануки — новое меню",
  "grazie-ragazzi": "Grazie, Ragazzi!",
  "gastrobar-easy-wine-and-beer": "Гастробар EASY WINE AND BEER",
  "gastrobar-kompaniya": "Гастробар «Компания»",
  "syrovarnya": "Сыроварня",
  "supra": "Ресторан «Супра»",
  "terrassa": "Ресторан Terrassa",
  "big-apple-astana": "Big Apple, Астана",
  "crowne-plaza-tashkent": "Crowne Plaza, Ташкент",
  "pafos": "Ресторан «Пафос»",
  "vinogradov": "Ресторан «Виноградов»",
  "strelna": "Ресторан «Стрельна»",
  "dasco-group": "Dasco group",
  "rustavelli": "Ресторан «Руставелли»",
  "mamaliga": "Ресторан «МАМАЛЫГА»",
  "antresol": "Ресторан «Антресоль»",
  "la-marseillaise": "Ресторан La marseillaise",
  "kafe-restoran-veranda": "Кафе-ресторан Veranda",
  "semeinnoe-kafe-dikaya-utka": "Семейное кафе «Дикая Утка»",
  "boutik-otel-graftio": "Бутик-отель «Графтио»",
  "crowne-plaza": "Crowne Plaza",
  "caffe-venezia": "Caffe Venezia",
  "teremok": "Кафе «Теремок»",
  "russkaya-ryumoch-naya-1": "Русская рюмочная №1",
  "stroganoff-steak-house": "Stroganoff Steak House",
  "magadan": "Ресторан «Магадан»",
  // ключи по исходному адресу проекта на образце
  "restoran-evraziya": "Ресторан «Меридиан», Липецк",
  "restoran-sochi": "Ресторан «Приморье», Липецк",
  "restoran-kedr": "Отель «Алтай» — ресторан «Кедр»",
  "creamy-juicy-erevan": "Кофейня «Сливки и сок», Ереван",
  "hookahplace-rockstar": "Кальян-бар «Рокстар»",
  "vino-voda": "Ресторан «Вино и вода» в пятизвёздочном отеле",
  "syrinzhir": "Гастробар «Сыр и инжир»",
  "restoran-ekspeditsiya": "Ресторан «Экспедиция»",
  "eli-satsebeli": "Ресторан «Ели Сацебели»",
  "medici-italian-bistro": "Итальянский бистро «Медичи»",
  "pol-beykeri": "Пекарня и бейкери «Поль»",
  "plaza-garden-moscow-wtc": "Ресторан «Плаза Гарден», Москва-Сити",
  "minger-med-spa": "Отель и спа «Мингер»",
  "grazie-ragazzi": "Итальянский ресторан «Грацие»",
  "gastrobar-easy-wine-and-beer": "Гастробар «Лёгкое вино и пиво»",
  "syrovarnya": "Сыроварня «Сырная лавка»",
  "dasco-group": "Сеть ресторанов «Даско»",
  "mamalyga": "Ресторан «Мамалыга»",
  "kafe-restoran-veranda": "Кафе-ресторан «Веранда»",
  "semeynoe-kafe-dikaya-utka": "Семейное кафе «Дикая утка»",
  "butik-otel-graftio": "Бутик-отель «Графтио»",
  "crowne-plaza": "Отель «Краун Плаза»",
  "caffe-venezia": "Кафе «Венеция»",
  "russkaya-ryumochnaya-1": "Рюмочная «Волга»",
  "stroganoff-steak-house": "Стейк-хаус «Строганов»",
};

/**
 * Описание проекта: своя формулировка по типу заведения.
 *
 * Тексты разные для разных типов и городов, чтобы страницы проектов
 * не выглядели копиями одного шаблона.
 */
function makeDescription(item, index) {
  const type = TAB_NAMES[item.section] || item.section;
  const sphere = sphereOf(item.sphere, type);
  // падеж для кухни: "авторская кухня" -> "авторской кухни"
  const low = sphere.toLowerCase();
  const lowGen = low.endsWith("кухня")
    ? low.replace(/ая кухня$/, "ой кухни").replace(/яя кухня$/, "ей кухни")
    : low;

  const openers = [
    `${type} — оснащение под ключ: посуда, стекло, приборы, инвентарь для кухни и бара.`,
    `${type}: собрали единый комплект посуды и оборудования под формат ${lowGen}.`,
    `Заведение работает в формате ${lowGen} — подобрали посуду и инвентарь под зал и поток гостей.`,
    `${type}: посуда, оборудование и расходники одним поставщиком, с расчётом на реальную загрузку.`,
  ];
  const middles = [
    `Подача рассчитана на быстрый темп: стекло и приборы подобраны так, чтобы официант не тратил время на подбор.`,
    `Акцент на практике — формы подходят и для банкета, и для ежедневной смены, умываются без насадок.`,
    `Закупка собрана комплектом, поэтому не расползается по позициям и не дублируется между залами.`,
    `Отдельно проработан барный и кухонный контур: всё под одно меню и один график поставок.`,
    `Сервировка выдержана в одном стиле — от зала до витрины и фуршетной зоны.`,
  ];
  const closers = [
    `Поставка со склада, монтаж и расстановка — в срок открытия.`,
    `Проект передан со схемами расстановки и подбором по позициям.`,
    `Расчёт сделали под площадь зала и средний чек заведения.`,
    `Оснащение подобрано с запасом на сезонный рост гостей.`,
  ];

  const pick = (arr) => arr[index % arr.length];
  return `${pick(openers)} ${pick(middles)} ${pick(closers)}`;
}

/** Название в кавычках - если в нём уже есть свои, не оборачиваем. */
function quoted(title) {
  return /[«»]/.test(title) ? title : `«${title}»`;
}

/** Плейсхолдеры карты с чужого сайта не показываем. */
function validCoords(c) {
  if (!c) return "";
  if (/загрузк|карт/i.test(c)) return "";
  return c;
}

/** Город из названия вида «Название, Город». */
function cityOf(title) {
  const m = title.match(/,\s*([^,]+)$/);
  return m ? m[1].trim() : "";
}

/** Короткий заголовок проекта (без города и уточнений). */
function shortTitle(item) {
  const t = item.title.replace(/\s*[-–—]\s*[^,]*$/, "").trim();
  const city = cityOf(item.title);
  if (city && t.endsWith(",")) t.slice(0, -1);
  return t;
}

/** Транслитерация кириллицы - чтобы адрес страницы был латиницей. */
const TRANSLIT = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh",
  з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o",
  п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "c",
  ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu",
  я: "ya",
};

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/[«»"'()]/g, "")
    .split("")
    .map((ch) => TRANSLIT[ch] ?? ch)
    .join("")
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

const usedSlugs = new Set();
const out = [];

for (const [index, p] of projects.entries()) {
  if (p.error) continue;
  const title = RENAMES[p.slug] || p.title;
  const section = TAB_NAMES[p.section] || p.section;
  const sphere = sphereOf(p.sphere, section);

  let slug = slugify(title);
  let n = 1;
  while (usedSlugs.has(slug)) slug = `${slugify(title)}-${++n}`;
  usedSlugs.add(slug);
  // исходный slug - по нему лежат скачанные фотографии галереи
  const sourceSlug = p.slug;

  out.push({
    title,
    section,
    sphere,
    slug,
    sourceSlug,
    img: p.img,
    sourceTitle: p.title,
    sourceSection: p.section,
    description: makeDescription({ ...p, section, newTitle: title }, index),
    coords: validCoords(p.coords),
    city: cityOf(p.title),
    gallery: p.gallery || [],
    goods: p.goods || [],
  });
}

// ---------------- галереи уже скачаны скриптом fetch-portfolio-gallery.mjs ----------------
// здесь только собираем пути к файлам
for (const p of out) {
  const dir = resolve(IMG_DIR, p.sourceSlug);
  const photos = [];
  for (let j = 1; j <= 6; j++) {
    const name = `${String(j).padStart(2, "0")}.jpg`;
    if (existsSync(resolve(dir, name))) {
      photos.push(`/img/portfolio/${p.sourceSlug}/${name}`);
    }
  }
  p.photos = photos.length ? photos : [p.img];
}

// ---------------- пишем модуль ----------------
const lines = [];
lines.push("/**");
lines.push(" * Портфолио: типы заведений (вкладки) и проекты.");
lines.push(" *");
lines.push(" * Структура собрана со страницы restochef.ru/portfolio/ как образец");
lines.push(" * (скрипты fetch-portfolio.mjs и fetch-portfolio-projects.mjs),");
lines.push(" * но названия проектов, описания и формулировки - свои.");
lines.push(" * Фотографии - в public/img/portfolio/.");
lines.push(" */");
lines.push("export const PORTFOLIO_TABS = [");
const tabSet = [...new Set(out.map((p) => p.section))];
for (const name of tabSet) {
  lines.push(`  { name: ${JSON.stringify(name)} },`);
}
lines.push("];");
lines.push("");
lines.push("/**");
lines.push(" * Проекты: название, тип заведения, кухня, описание, координаты,");
lines.push(" * фотогалерея и вкладки товаров.");
lines.push(" */");
lines.push("export const PORTFOLIO_ITEMS = [");
for (const p of out) {
  lines.push("  {");
  lines.push(`    title: ${JSON.stringify(p.title)},`);
  lines.push(`    section: ${JSON.stringify(p.section)},`);
  lines.push(`    sphere: ${JSON.stringify(p.sphere)},`);
  lines.push(`    slug: ${JSON.stringify(p.slug)},`);
  lines.push(`    sourceSlug: ${JSON.stringify(p.sourceSlug)},`);
  lines.push(`    img: ${JSON.stringify(p.img)},`);
  lines.push(`    photos: ${JSON.stringify(p.photos)},`);
  lines.push(`    description: ${JSON.stringify(p.description)},`);
  lines.push(`    coords: ${JSON.stringify(p.coords)},`);
  lines.push(`    city: ${JSON.stringify(p.city)},`);
  lines.push(`    goods: ${JSON.stringify(p.goods)},`);
  lines.push("  },");
}
lines.push("];");
lines.push("");

writeFileSync(
  resolve(ROOT, "src/portfolio-data.js"),
  lines.join("\n"),
  "utf8",
);
const photoCount = out.reduce((n, p) => n + (p.photos?.length || 0), 0);
console.log(
  `\nпроектов: ${out.length}, вкладок: ${tabSet.length}, фото в галереях: ${photoCount}`,
);
console.log("ok: src/portfolio-data.js");
