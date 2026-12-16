import { chromium } from "playwright";

const EXE =
  "C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe";
const BASE = process.argv[2] || "http://127.0.0.1:4175";
const OUT = "C:/Users/Gditneverends/AppData/Local/Temp/opencode/restika/shots";

const browser = await chromium.launch({ executablePath: EXE });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const log = [];
const errors = [];
page.on("pageerror", (e) => errors.push(String(e).slice(0, 140)));
// сброс фильтров спрашивает подтверждение - подтверждаем
page.on("dialog", (d) => d.accept());

await page.goto(BASE + "/catalog/all?filters=1", { waitUntil: "networkidle" });
await page.waitForTimeout(900);

const snap = () =>
  page.evaluate(() => ({
    групп: [
      ...document.querySelectorAll(".filters__group .filters__label"),
    ].map((e) => e.textContent.replace(/\s*[+×]\s*$/, "").trim()),
    линеек: document.querySelectorAll(".filters__thumb").length,
    чипов: [...document.querySelectorAll(".catalog__chip")].map((e) =>
      e.textContent.replace("×", "").trim(),
    ),
    счётчик: document.querySelector(".catalog__count")?.textContent?.trim(),
    товаров: document.querySelectorAll(".product").length,
    вКарточке: document.querySelector(".product__coll")?.textContent?.trim(),
  }));

log.push({ step: "старт", ...(await snap()) });

// раскрываем группу «Линейка» и выбираем две линейки
const lineyka = page.locator('.filters__group[data-group="collection"]');
if (!(await lineyka.evaluate((el) => el.classList.contains("is-open")))) {
  await lineyka.locator(".filters__label").click();
  await page.waitForTimeout(300);
}
await lineyka.locator(".filters__list label").first().click();
await page.waitForTimeout(400);
log.push({ step: "выбрана линейка №1", ...(await snap()) });

await lineyka.locator(".filters__list label").nth(1).click();
await page.waitForTimeout(400);
log.push({ step: "выбраны две линейки", ...(await snap()) });
await page.screenshot({ path: `${OUT}/catalog-collections.png` });

// добавляем категорию — пересечение с линейками
const cat = page.locator('.filters__group[data-group="cat"]');
await cat.locator(".filters__label").click();
await page.waitForTimeout(300);
if (!(await cat.evaluate((el) => el.classList.contains("is-open")))) {
  await cat.locator(".filters__label").click();
  await page.waitForTimeout(300);
}
await cat.locator(".filters__list label").first().click();
await page.waitForTimeout(400);
log.push({ step: "добавлена категория", ...(await snap()) });
await page.screenshot({ path: `${OUT}/catalog-categories.png` });

// снимаем чип — фильтр снимается
await page.locator(".catalog__chip").first().click();
await page.waitForTimeout(400);
log.push({ step: "снят первый чип", ...(await snap()) });

// сброс фильтров: сперва подтверждение в диалоге сайта
await page.locator(".filters__head button", { hasText: "Сбросить" }).click();
await page.waitForTimeout(400);
await page.locator(".modal__box--confirm button", { hasText: "Сбросить" }).click();
await page.waitForTimeout(400);
log.push({ step: "сброс фильтров", ...(await snap()) });

// мобильный вид
const mob = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const m = await mob.newPage();
m.on("pageerror", (e) => errors.push("mobile: " + String(e).slice(0, 140)));
await m.goto(BASE + "/catalog/all?filters=1", { waitUntil: "networkidle" });
await m.waitForTimeout(900);
const mobState = await m.evaluate(() => {
  const f = document.querySelector(".filters");
  return {
    сайдбарВидим: f ? getComputedStyle(f).display : "нет .filters",
    колонок: getComputedStyle(document.querySelector(".catalog"))
      .gridTemplateColumns,
  };
});
await m.click(".filters-toggle");
await m.waitForTimeout(400);
mobState.послеКнопки = await m.evaluate(() => {
  const f = document.querySelector(".filters");
  return f ? getComputedStyle(f).display : "нет .filters";
});
await m.screenshot({ path: `${OUT}/catalog-mobile.png`, fullPage: false });
log.push({ step: "мобильный", ...mobState });

log.push({ step: "ошибки", список: errors });
console.log(JSON.stringify(log, null, 1));
await browser.close();
