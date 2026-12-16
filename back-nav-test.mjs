import { chromium } from "playwright";

/**
 * Проверка кнопки «назад» на страницах корзины, избранного и личного
 * кабинета: стрелка должна возвращать туда, откуда пришли, а не
 * на главную. При прямом входе на страницу - уводим на главную.
 */
const EXE =
  "C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe";
const BASE = process.argv[2] || "http://127.0.0.1:4175";

const browser = await chromium.launch({ executablePath: EXE });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const log = [];
const errors = [];
page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));

const path = () => page.url().replace(BASE, "") || "/";

/** Перейти на страницу, открыть корзину/избранное/вход, нажать «назад». */
async function scenario(label, from, opener) {
  await page.goto(BASE + from, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  await opener();
  await page.waitForTimeout(600);
  const opened = path();
  await page.locator(".breadcrumbs__home").first().click();
  await page.waitForTimeout(600);
  log.push({
    шаг: label,
    откуда: from,
    открыли: opened,
    назад: path(),
    ок: path() === from,
  });
}

// 1. корзина из раздела каталога
await scenario("корзина из раздела", "/catalog/stolovye-pribory", () =>
  page.locator(".cart-btn").click(),
);

// 2. избранное из портфолио
await scenario("избранное из портфолио", "/portfolio", () =>
  page.locator(".wish-btn").click(),
);

// 3. вход из портфолио
await scenario("вход из портфолио", "/portfolio", () =>
  page.locator(".auth-link").click(),
);

// 4. корзина со страницы товара
await scenario("корзина со страницы товара", "/product/3", () =>
  page.locator(".cart-btn").click(),
);

// 5. избранное со страницы товара
await scenario("избранное со страницы товара", "/product/3", () =>
  page.locator(".wish-btn").click(),
);

// 6. личный кабинет после входа
await page.goto(BASE + "/portfolio", { waitUntil: "networkidle" });
await page.waitForTimeout(500);
await page.locator(".auth-link").click();
await page.waitForTimeout(600);
await page.fill(".auth__field:nth-of-type(1) input", "ivan@company.ru");
await page.fill(".auth__field:nth-of-type(2) input", "пароль");
await page.click(".auth__submit");
await page.waitForURL("**/account");
await page.waitForTimeout(600);
await page.locator(".breadcrumbs__home").first().click();
await page.waitForTimeout(600);
log.push({
  шаг: "ЛК после входа",
  откуда: "/portfolio",
  открыли: "/account",
  назад: path(),
  ок: path() === "/portfolio",
});

// 7. прямой вход на страницу - возвращаем на главную
const p2 = await browser.newPage();
for (const route of ["/cart", "/wishlist"]) {
  await p2.goto(BASE + route, { waitUntil: "networkidle" });
  await p2.waitForTimeout(500);
  await p2.locator(".breadcrumbs__home").first().click();
  await p2.waitForTimeout(600);
  log.push({
    шаг: "прямой вход " + route,
    откуда: route,
    открыли: route,
    назад: p2.url().replace(BASE, "") || "/",
    ок: (p2.url().replace(BASE, "") || "/") === "/",
  });
}
await p2.close();

log.push({ шаг: "ошибки", список: errors });
console.log(JSON.stringify(log, null, 1));
await browser.close();
