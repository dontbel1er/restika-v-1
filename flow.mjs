import { chromium } from 'playwright'

const EXE = 'C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe'
const BASE = process.argv[2] || 'http://127.0.0.1:5175'
const log = []

const browser = await chromium.launch({ executablePath: EXE })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })

await page.goto(BASE + '/', { waitUntil: 'networkidle' })

// 1. добавить товар в корзину на главной
await page.locator('.product__add').first().click()
await page.waitForTimeout(400)
log.push({ step: 'после добавления на главной', badge: await page.locator('.cart-btn__count').innerText() })

// 2. перейти в каталог через дропдаун шапки — счётчик должен сохраниться
await page.hover('.header__cat')
await page.waitForTimeout(400)
await page.click('.cat-dropdown__all')
await page.waitForTimeout(700)
log.push({ step: 'после перехода в каталог', url: new URL(page.url()).pathname, badge: await page.locator('.cart-btn__count').innerText() })

// 3. на главную и обратно в каталог
await page.click('.header__logo')
await page.waitForTimeout(600)
log.push({ step: 'после возврата на главную', badge: await page.locator('.cart-btn__count').innerText() })

// 4. корзина: товар на месте
await page.click('.cart-btn')
await page.waitForTimeout(700)
log.push({
  step: 'страница корзины',
  url: new URL(page.url()).pathname,
  rows: await page.locator('.cart__row').count(),
  total: await page.locator('.cart__sumline.total span').last().innerText(),
})

// 5. перезагрузка — корзина не должна обнулиться
await page.reload({ waitUntil: 'networkidle' })
await page.waitForTimeout(600)
log.push({ step: 'после F5', rows: await page.locator('.cart__row').count(), badge: await page.locator('.cart-btn__count').innerText() })

// 6. поиск: подсказки появляются без Enter
await page.goto(BASE + '/', { waitUntil: 'networkidle' })
await page.fill('.search__input input', 'столов')
await page.waitForTimeout(400)
log.push({ step: 'подсказки поиска без Enter', подсказок: await page.locator('.search__hint li').count() })

// 7. клик по подсказке ведёт в каталог
await page.locator('.search__hint li').first().click()
await page.waitForTimeout(600)
log.push({ step: 'клик по подсказке', url: page.url().replace(BASE, '') })

// 8. FAQ аккордеон
await page.goto(BASE + '/', { waitUntil: 'networkidle' })
await page.locator('.faq__q').nth(2).click()
await page.waitForTimeout(300)
log.push({ step: 'FAQ раскрыт', ответ: (await page.locator('.faq__a').first().innerText()).slice(0, 50) })

console.log(JSON.stringify(log, null, 1))
await browser.close()
