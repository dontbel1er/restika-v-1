import { chromium } from 'playwright'

const EXE = 'C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe'
const BASE = process.argv[2] || 'http://127.0.0.1:4175'
const OUT = 'C:/Users/Gditneverends/AppData/Local/Temp/opencode/restika/shots'
const log = []
const errors = []

const browser = await chromium.launch({ executablePath: EXE })

// ---------------- десктоп ----------------
const ctx = await browser.newContext({ viewport: { width: 1440, height: 950 } })
const page = await ctx.newPage()
page.on('pageerror', (e) => errors.push(String(e).slice(0, 140)))

// 0. гость: избранное доступно
await page.goto(BASE + '/catalog/all', { waitUntil: 'networkidle' })
await page.waitForSelector('.catalog .products .product')
await page.waitForTimeout(400)
log.push({
  шаг: '0. гость: избранное доступно',
  кнопкаВШапке: await page.locator('.wish-btn').count(),
  сердечкиНаКарточках: await page.locator('.product__wish').count(),
})

// 1. вход
await page.goto(BASE + '/login', { waitUntil: 'networkidle' })
await page.waitForTimeout(300)
await page.fill('.auth__field:nth-of-type(1) input', 'ivan@company.ru')
await page.fill('.auth__field:nth-of-type(2) input', 'любойпароль')
await page.click('.auth__submit')
await page.waitForURL('**/account')
await page.waitForTimeout(400)
log.push({
  шаг: '1. вход (условный)',
  url: page.url().replace(BASE, ''),
  имяВКабинете: await page.locator('.account__list dd').first().innerText(),
  имяВШапке: await page.locator('.auth-link span').innerText().catch(() => '-'),
})

// 2. избранное доступно авторизованному
await page.goto(BASE + '/catalog/all', { waitUntil: 'networkidle' })
await page.waitForSelector('.catalog .products .product')
await page.waitForTimeout(400)
const heart = page.locator('.catalog .products .product__wish').first()
const heartBefore = await heart.getAttribute('aria-pressed')
await heart.click()
await page.waitForTimeout(400)
const heartAfter = await heart.getAttribute('aria-pressed')
const counter = await page.locator('.wish-btn__count').innerText().catch(() => '0')
log.push({
  шаг: '2. избранное: сердечко на карточке',
  было: heartBefore,
  стало: heartAfter,
  счётчикВШапке: counter,
})

// 3. страница избранного
await page.click('.wish-btn')
await page.waitForURL('**/wishlist')
await page.waitForTimeout(500)
log.push({
  шаг: '3. страница избранного',
  строк: await page.locator('.cart__list .cart__row').count(),
  заголовок: await page.locator('h1').innerText(),
})

// 4. сохраняется после перезагрузки
await page.reload({ waitUntil: 'networkidle' })
await page.waitForTimeout(400)
log.push({ шаг: '4. после F5', строк: await page.locator('.cart__list .cart__row').count() })

// 5. удаление
await page.locator('.cart__row .cart__remove').first().click()
await page.waitForTimeout(400)
log.push({
  шаг: '5. удаление',
  строк: await page.locator('.cart__list .cart__row').count(),
  пустоеСостояние: await page.locator('.cart__empty').count(),
})

// 6. вход сохраняется после перезагрузки
await page.goto(BASE + '/account', { waitUntil: 'networkidle' })
await page.reload({ waitUntil: 'networkidle' })
await page.waitForTimeout(400)
log.push({
  шаг: '6. после F5',
  имяВШапке: await page.locator('.auth-link span').innerText().catch(() => '-'),
  вКабинете: await page.locator('.account__list dd').first().innerText().catch(() => '-'),
})

// 7. выход
await page.click('.account__card .btn--ghost')
await page.waitForTimeout(400)
log.push({
  шаг: '7. выход',
  вШапке: await page.locator('.auth-link span').innerText().catch(() => '-'),
  кабинет: await page.locator('.cart__empty h3').innerText().catch(() => '-'),
  избранноеВШапке: await page.locator('.wish-btn').count(),
})
await page.screenshot({ path: `${OUT}/account.png` })

// ---------------- мобильный ----------------
const mctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
})
const m = await mctx.newPage()
m.on('pageerror', (e) => errors.push(String(e).slice(0, 140)))
await m.goto(BASE + '/catalog/all', { waitUntil: 'networkidle' })
await m.waitForSelector('.catalog .products .product')
await m.waitForTimeout(400)

const layout = await m.evaluate(() => {
  const logo = document.querySelector('.header__logo img').getBoundingClientRect()
  const right = document.querySelector('.header__right').getBoundingClientRect()
  return {
    документШиреОкна: document.documentElement.scrollWidth > window.innerWidth,
    логотипПравый: Math.round(logo.right),
    правыйБлокНачало: Math.round(right.left),
    наложение: logo.right > right.left + 1,
  }
})
log.push({ шаг: '8. мобильная шапка (гость)', ...layout })

// меню гостя
await m.click('.burger')
await m.waitForTimeout(450)
log.push({
  шаг: '9. мобильное меню (гость)',
  пункты: await m.locator('.mobile-menu__item').allInnerTexts(),
  кнопкаВходаВМеню: await m.locator('.mobile-menu__item', { hasText: 'Войти' }).count(),
  профильВШапке: await m.locator('.auth-link').count(),
})

// меню авторизованного
await m.goto(BASE + '/login', { waitUntil: 'networkidle' })
await m.fill('.auth__field:nth-of-type(1) input', 'ivan@company.ru')
await m.fill('.auth__field:nth-of-type(2) input', 'pass')
await m.click('.auth__submit')
await m.waitForURL('**/account')
await m.goto(BASE + '/catalog/all', { waitUntil: 'networkidle' })
await m.waitForSelector('.catalog .products .product')
await m.click('.burger')
await m.waitForTimeout(450)
log.push({
  шаг: '10. мобильное меню (вошёл)',
  пункты: await m.locator('.mobile-menu__item').allInnerTexts(),
  сердечек: await m.locator('.product__wish').count(),
  кнопкаВыходаВМеню: await m.locator('.mobile-menu__item', { hasText: 'Выйти' }).count(),
  кнопкаВходаВМеню: await m.locator('.mobile-menu__item', { hasText: 'Войти' }).count(),
})
await m.screenshot({ path: `${OUT}/mobile-menu-wish.png`, clip: { x: 0, y: 40, width: 390, height: 620 } })

// выход доступен в личном кабинете
await m.goto(BASE + '/account', { waitUntil: 'networkidle' })
await m.waitForTimeout(500)
log.push({
  шаг: '10b. выход в личном кабинете',
  кнопкаВыхода: await m.locator('button', { hasText: 'Выйти' }).count(),
})

log.push({ шаг: 'ошибки', список: errors })
console.log(JSON.stringify(log, null, 1))
await browser.close()
