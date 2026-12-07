import { chromium } from 'playwright'

const EXE = 'C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe'
const BASE = process.argv[2] || 'http://127.0.0.1:4175'
const OUT = 'C:/Users/Gditneverends/AppData/Local/Temp/opencode/restika/shots'

const browser = await chromium.launch({ executablePath: EXE })
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
})
const page = await ctx.newPage()
const log = []
const errors = []
page.on('pageerror', (e) => errors.push(String(e).slice(0, 140)))

await page.goto(BASE + '/', { waitUntil: 'networkidle' })
await page.waitForTimeout(1200)

// 1. бургер виден, горизонтальной ленты нет
log.push({
  step: 'шапка',
  бургерВиден: await page.locator('.burger').isVisible(),
  лентаМенюСкрыта: !(await page.locator('.header__nav').isVisible()),
})

// 2. открываем меню: оранжевый фон, без рамок, без телефона и корзины
await page.click('.burger')
await page.waitForTimeout(400)
const panel = await page.evaluate(() => {
  const el = document.querySelector('.mobile-menu')
  const cs = getComputedStyle(el)
  const items = [...document.querySelectorAll('.mobile-menu__item')]
  return {
    фон: cs.backgroundColor,
    рамка: cs.borderTopWidth,
    разделителей: items.filter((i) => getComputedStyle(i).borderBottomWidth !== '0px').length,
    пунктов: items.length,
    телефонВМеню: document.querySelectorAll('.mobile-menu__phone').length,
    корзинаВМеню: document.querySelectorAll('.mobile-menu__cart').length,
    ссылок: document.querySelectorAll('.mobile-menu__nav a').length,
  }
})
log.push({ step: 'панель меню', ...panel })
await page.screenshot({ path: `${OUT}/mobile-menu.png` })

// 3. подменю каталога (кнопка «Каталог», а не первый пункт - теперь это «Поиск по каталогу»)
await page.getByRole('button', { name: 'Каталог', exact: true }).click()
await page.waitForTimeout(400)
log.push({
  step: 'подменю каталога',
  подкатегорий: await page.locator('.mobile-menu__sub li').count(),
  ссылкаНаВесьКаталог: await page.locator('.mobile-menu__sub-all').count(),
  иконкаCandyBox: await page.locator('.mobile-menu__sub-icon').count(),
  наУровнеКаталога: await page.evaluate(() => {
    const cat = [...document.querySelectorAll('.mobile-menu__item')].find((e) =>
      e.textContent.trim().startsWith('Каталог'),
    )
    const all = document.querySelector('.mobile-menu__sub-all')
    if (!cat || !all) return null
    const catText = document.createRange()
    catText.selectNode(cat.firstChild)
    const allText = document.createRange()
    allText.selectNode([...all.childNodes].find((n) => n.nodeType === 3))
    return Math.round(allText.getBoundingClientRect().left - catText.getBoundingClientRect().left)
  }),
})
await page.screenshot({ path: `${OUT}/mobile-menu-sub.png` })

// 4. переход по «Весь каталог» закрывает панель
await page.click('.mobile-menu__sub-all')
await page.waitForTimeout(700)
log.push({
  step: 'переход',
  url: new URL(page.url()).pathname,
  панельЗакрыта: !(await page.locator('.mobile-menu').count()),
})

// 5. панель поиска (на телефоне поиск - кнопка по центру шапки, в меню его нет)
const searchInHeader = await page.evaluate(() => {
  const btn = document.querySelector('.search-toggle')
  if (!btn) return null
  const r = btn.getBoundingClientRect()
  return {
    видна: getComputedStyle(btn).display !== 'none',
    центр: Math.round(r.left + r.width / 2),
    экранЦентр: Math.round(window.innerWidth / 2),
  }
})
log.push({
  step: 'поиск по центру шапки',
  ...searchInHeader,
  пунктВМеню: await page.locator('.mobile-menu__search').count(),
})
await page.click('.search-toggle')
await page.waitForTimeout(350)
await page.fill('.mobile-search .search__input input', 'столов')
await page.waitForTimeout(400)
log.push({
  step: 'мобильный поиск',
  подсказок: await page.locator('.mobile-search .search__hint li').count(),
  выходитЗаЭкран: await page.evaluate(() => {
    const r = document.querySelector('.mobile-search .search__hint')?.getBoundingClientRect()
    return r ? r.right > window.innerWidth + 1 : false
  }),
})
await page.screenshot({ path: `${OUT}/mobile-search.png` })

// 6. закрытие по клику вне + отсутствие горизонтального скролла
await page.click('body', { position: { x: 200, y: 600 } })
await page.waitForTimeout(300)
log.push({
  step: 'итог',
  панелейОсталось: await page.locator('.mobile-search, .mobile-menu').count(),
  scrollW: await page.evaluate(() => document.documentElement.scrollWidth),
  clientW: await page.evaluate(() => document.documentElement.clientWidth),
  ошибки: errors,
})
console.log(JSON.stringify(log, null, 1))
await browser.close()
