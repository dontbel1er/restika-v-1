import { chromium } from "playwright";

/**
 * Проверка новой структуры каталога (как на старой версии сайта):
 *   раздел -> блоки брендов -> карточки серий -> страница серии с товарами.
 */
const EXE =
  "C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe";
const BASE = process.argv[2] || "http://127.0.0.1:4175";
const OUT = "C:/Users/Gditneverends/AppData/Local/Temp/opencode/restika/shots";

const browser = await chromium.launch({ executablePath: EXE });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const log = [];
const errors = [];
page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));

// 1. страница раздела: блоки брендов и карточки серий
await page.goto(BASE + "/catalog/stolovye-pribory", { waitUntil: "networkidle" });
await page.waitForSelector(".catcard");
await page.waitForTimeout(600);

const section = await page.evaluate(() => ({
  заголовок: document.querySelector("h1")?.textContent.trim(),
  брендов: document.querySelectorAll(".catgroup").length,
  серий: document.querySelectorAll(".catcard").length,
  первыйБренд: document.querySelector(".catgroup__title")?.textContent.trim(),
  фото: document.querySelectorAll(".catcard__media img").length,
  безФото: document.querySelectorAll(".catcard__noimg").length,
  уКарточекЕстьСсылка: !!document
    .querySelector(".catcard")
    ?.getAttribute("href")
    ?.includes("/catalog/stolovye-pribory/"),
}));
log.push({ шаг: "1. раздел", ...section });
await page.screenshot({ path: `${OUT}/catalog-section.png` });

// 2. клик по карточке серии -> страница серии с товарами
const firstCard = page.locator(".catcard").first();
const cardText = (await firstCard.innerText()).trim().replace(/\n/g, " | ");
await firstCard.click();
await page.waitForTimeout(900);

const series = await page.evaluate(() => ({
  адрес: location.pathname,
  заголовок: document.querySelector("h1")?.textContent.trim(),
  товаров: document.querySelectorAll(".product").length,
  счётчик: document.querySelector(".catalog__count")?.textContent.trim(),
  естьФильтры: document.querySelectorAll(".filters__group").length,
  хлебныеКрошки: document.querySelector(".breadcrumbs")?.textContent.trim(),
}));
log.push({ шаг: "2. серия", карточка: cardText, ...series });
await page.screenshot({ path: `${OUT}/catalog-series.png` });

// 3. фильтр «Бренд» на странице серии работает
// (панель скрыта по умолчанию - включаем её адресом ?filters=1)
await page.goto(page.url() + "?filters=1", { waitUntil: "networkidle" });
await page.waitForTimeout(600);
const brand = page.locator('.filters__group[data-group="brand"]');
if (!(await brand.evaluate((el) => el.classList.contains("is-open")))) {
  await brand.locator(".filters__label").click();
  await page.waitForTimeout(300);
}
const brandRows = await brand.locator(".filters__list label").count();
const filtersVisible = await page.locator(".filters").isVisible();
log.push({ шаг: "3. фильтр бренда", вариантов: brandRows, панельВидна: filtersVisible });

// 4. все разделы каталога открываются
const cats = [
  "stolovye-pribory",
  "farfor-i-keramicheskaya-posuda",
  "barnoe-i-restorannoe-steklo",
  "predmety-servirovki",
  "barnyj-inventar",
  "kuhonnyj-inventar",
  "oborudovanie-dlya-kejteringa",
  "elektromehanicheskoe-oborudovanie",
  "tehnologicheskoe-oborudovanie",
  "professionalnaya-himiya",
  "oborudovanie-dlya-fast-fuda",
];
const catsState = [];
for (const c of cats) {
  await page.goto(BASE + "/catalog/" + c, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(400);
  catsState.push({
    раздел: c,
    заголовок: await page.locator("h1").first().innerText().catch(() => "нет"),
    брендов: await page.locator(".catgroup").count(),
    серий: await page.locator(".catcard").count(),
  });
}
log.push({ шаг: "4. все разделы", разделов: catsState });

// 5. мобильный вид раздела
const mob = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const m = await mob.newPage();
m.on("pageerror", (e) => errors.push("mobile: " + String(e).slice(0, 160)));
await m.goto(BASE + "/catalog/stolovye-pribory", { waitUntil: "networkidle" });
await m.waitForSelector(".catcard");
await m.waitForTimeout(600);
const mobile = await m.evaluate(() => {
  const g = document.querySelector(".catgroup__grid");
  return {
    колонок: getComputedStyle(g).gridTemplateColumns.split(" ").length,
    серий: document.querySelectorAll(".catcard").length,
  };
});
log.push({ шаг: "5. мобильный", ...mobile });
await m.screenshot({ path: `${OUT}/catalog-section-mobile.png` });

log.push({ шаг: "ошибки", список: errors });
console.log(JSON.stringify(log, null, 1));
await browser.close();
