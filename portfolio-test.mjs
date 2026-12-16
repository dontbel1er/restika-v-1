import { chromium } from "playwright";

/**
 * Проверка портфолио: список проектов, вкладки-фильтры и страница проекта.
 *
 * Страница проекта - макет по образцу restochef.ru/portfolio/<проект>/:
 * описание, свойства (сфера, карта, город), кнопки, фотогалерея, товары.
 */
const EXE =
  "C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe";
const BASE = process.argv[2] || "http://127.0.0.1:4175";
const OUT = "C:/Users/Gditneverends/AppData/Local/Temp/opencode/restika/shots";

const browser = await chromium.launch({ executablePath: EXE });
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
const log = [];
const errors = [];
page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));

// 1. список портфолио
await page.goto(BASE + "/portfolio", { waitUntil: "networkidle" });
await page.waitForTimeout(700);

const list = await page.evaluate(() => ({
  заголовок: document.querySelector("h1")?.textContent.trim(),
  вкладок: document.querySelectorAll(".pftab").length,
  проектов: document.querySelectorAll(".pfcard").length,
  битыхФото: [...document.querySelectorAll(".pfcard img")].filter(
    (i) => i.complete && i.naturalWidth === 0,
  ).length,
}));
log.push({ шаг: "1. список", ...list });
await page.screenshot({ path: `${OUT}/pf-list.png` });

// 2. фильтр по вкладке
const tabName = await page.locator(".pftab").nth(1).innerText();
await page.locator(".pftab").nth(1).click();
await page.waitForTimeout(500);
const filtered = await page.evaluate(() => ({
  проектов: document.querySelectorAll(".pfcard").length,
  подписи: [...new Set(
    [...document.querySelectorAll(".pfcard__section")].map((e) => e.textContent.trim()),
  )],
}));
log.push({ шаг: "2. вкладка", вкладка: tabName, ...filtered });

// 3. страница проекта
await page.locator(".pftab").first().click();
await page.waitForTimeout(400);
await page.locator(".pfcard__link").first().click();
await page.waitForTimeout(900);

const project = await page.evaluate(() => ({
  адрес: location.pathname,
  заголовок: document.querySelector("h1")?.textContent.trim(),
  описание: !!document.querySelector(".pfproject__text"),
  свойства: [...document.querySelectorAll(".pfproject__prop")].map((e) =>
    e.textContent.replace(/\s+/g, " ").trim(),
  ),
  кнопок: [...document.querySelectorAll(".pfproject__actions a")].map((e) =>
    e.textContent.trim(),
  ),
  фотоВГалерее: document.querySelectorAll(".pfgallery__item").length,
  вкладокТоваров: document.querySelectorAll(".pftabs--sm .pftab").length,
  товаров: document.querySelectorAll(".pfgood").length,
  другихПроектов: document.querySelectorAll(".pfgrid--small .pfcard").length,
}));
log.push({ шаг: "3. страница проекта", ...project });
await page.screenshot({ path: `${OUT}/pf-project.png` });

// 4. просмотрщик фотографии
await page.locator(".pfgallery__item").first().click();
await page.waitForTimeout(500);
const viewerOpen = await page.locator(".pfshot").count();
await page.locator(".pfshot__close").click();
await page.waitForTimeout(300);
const viewerClosed = (await page.locator(".pfshot").count()) === 0;
log.push({ шаг: "4. просмотрщик", открылся: viewerOpen === 1, закрылся: viewerClosed });

// 5. переключение вкладки товаров
const goodsBefore = await page.locator(".pfgood").count();
await page.locator(".pftabs--sm .pftab").nth(1).click();
await page.waitForTimeout(500);
const goodsAfter = await page.locator(".pfgood").count();
log.push({ шаг: "5. вкладка товаров", было: goodsBefore, стало: goodsAfter });

// 6. мобильный вид
const mob = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const m = await mob.newPage();
m.on("pageerror", (e) => errors.push("mobile: " + String(e).slice(0, 160)));
await m.goto(BASE + "/portfolio", { waitUntil: "networkidle" });
await m.waitForTimeout(700);
const mobile = await m.evaluate(() => ({
  вкладок: document.querySelectorAll(".pftab").length,
  проектов: document.querySelectorAll(".pfcard").length,
  колонок: getComputedStyle(document.querySelector(".pfgrid"))
    .gridTemplateColumns.split(" ").length,
}));
await m.screenshot({ path: `${OUT}/pf-mobile.png` });
log.push({ шаг: "6. мобильный", ...mobile });

log.push({ шаг: "ошибки", список: errors });
console.log(JSON.stringify(log, null, 1));
await browser.close();
