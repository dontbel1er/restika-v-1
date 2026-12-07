import { chromium } from 'playwright'

const EXE = 'C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe'
const BASE = process.argv[2] || 'http://127.0.0.1:4175'
const OUT = 'C:/Users/Gditneverends/AppData/Local/Temp/opencode/restika/shots'
const log = []
const errors = []

const browser = await chromium.launch({ executablePath: EXE })

// ---------- мобильный ----------
const mctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
})
const m = await mctx.newPage()
m.on('pageerror', (e) => errors.push(String(e).slice(0, 140)))
await m.goto(BASE + '/', { waitUntil: 'networkidle' })
await m.waitForSelector('.burger')
await m.click('.burger')
await m.waitForTimeout(450)

const caret = m.locator('.mobile-menu__caret svg')
const state = async () => ({
  transform: await caret.evaluate((e) => getComputedStyle(e).transform),
  подменюОткрыто: await m.locator('.mobile-menu__sub').count(),
  классКнопки: await m.locator('.mobile-menu__item').first().getAttribute('class'),
})

const before = await state()
await m.locator('.mobile-menu__item').first().click()
await m.waitForTimeout(500)
const opened = await state()
await m.locator('.mobile-menu__item').first().click()
await m.waitForTimeout(500)
const closed = await state()

log.push({
  шаг: 'мобильный: «Каталог ▾» в бургер-меню',
  до: before.transform,
  приОткрытии: opened.transform,
  подменюОткрыто: opened.подменюОткрыто,
  послеЗакрытия: closed.transform,
  ожидание: 'при открытии поворот 180°, при закрытии возвращается',
})
await m.locator('.mobile-menu__item').first().click()
await m.waitForTimeout(450)
await m.screenshot({ path: `${OUT}/caret-mobile.png`, clip: { x: 0, y: 60, width: 390, height: 320 } })

// ---------- десктоп ----------
const wctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const w = await wctx.newPage()
w.on('pageerror', (e) => errors.push(String(e).slice(0, 140)))
await w.goto(BASE + '/', { waitUntil: 'networkidle' })
await w.waitForSelector('.header__cat-btn')
const dc = w.locator('.header__cat-caret svg')
const beforeD = await dc.evaluate((e) => getComputedStyle(e).transform)
await w.locator('.header__cat-btn').hover()
await w.waitForTimeout(450)
const hoverD = await dc.evaluate((e) => getComputedStyle(e).transform)
await w.mouse.move(10, 600)
await w.waitForTimeout(500)
const afterD = await dc.evaluate((e) => getComputedStyle(e).transform)
log.push({
  шаг: 'десктоп: «Каталог ▾» в шапке',
  до: beforeD,
  приНаведении: hoverD,
  послеУходаКурсора: afterD,
})

log.push({ шаг: 'ошибки', список: errors })
console.log(JSON.stringify(log, null, 1))
await browser.close()
