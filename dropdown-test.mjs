import { chromium } from 'playwright'

const EXE = 'C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe'
const BASE = process.argv[2] || 'http://127.0.0.1:4175'
const OUT = 'C:/Users/Gditneverends/AppData/Local/Temp/opencode/restika/shots'

const browser = await chromium.launch({ executablePath: EXE })
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
  serviceWorkers: 'allow',
})
const page = await ctx.newPage()
const log = []
const errors = []
page.on('pageerror', (e) => errors.push(String(e).slice(0, 140)))

await page.goto(BASE + '/', { waitUntil: 'networkidle' })
await page.waitForTimeout(2500)

// 1. новая сборка применена?
const build = await page.evaluate(() => ({
  метка: document.querySelector('.footer__build')?.textContent || null,
  скрипт: document.querySelector('script[src]')?.src.split('/').pop(),
  sw: null,
}))
log.push({ step: 'сборка в браузере', ...build })

// 2. мобильное меню: оранжевый элемент, без внутренних заливок
await page.click('.burger')
await page.waitForTimeout(500)
const menu = await page.evaluate(() => {
  const el = document.querySelector('.mobile-menu')
  const cs = getComputedStyle(el)
  const inner = [...el.querySelectorAll('*')].filter((n) => {
    const s = getComputedStyle(n)
    return s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent'
  })
  return {
    фонПанели: cs.backgroundColor,
    рамка: cs.borderTopWidth,
    радиус: cs.borderTopLeftRadius,
    отступы: cs.margin,
    внутреннихЗаливок: inner.length,
    телефонВМеню: document.querySelectorAll('.mobile-menu__phone').length,
    корзинаВМеню: document.querySelectorAll('.mobile-menu__cart').length,
  }
})
log.push({ step: 'мобильное меню', ...menu })
await page.screenshot({ path: `${OUT}/mobile-menu.png` })

// 3. десктопный дропдаун: оранжевый элемент без белых плиток внутри
const desk = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const d = await desk.newPage()
await d.goto(BASE + '/', { waitUntil: 'networkidle' })
await d.hover('.header__cat')
await d.waitForTimeout(500)
const dd = await d.evaluate(() => {
  const el = document.querySelector('.cat-dropdown')
  const cs = getComputedStyle(el)
  const tiles = [...document.querySelectorAll('.cat-tile')]
  const inner = [...el.querySelectorAll('*')].filter((n) => {
    const s = getComputedStyle(n)
    return s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent'
  })
  return {
    фон: cs.backgroundColor,
    рамка: cs.borderTopWidth,
    плиток: tiles.length,
    фонПлиток: tiles.map((t) => getComputedStyle(t).backgroundColor),
    цветПлиток: tiles.map((t) => getComputedStyle(t).color),
    внутреннихЗаливок: inner.length,
  }
})
log.push({ step: 'десктоп-дропдаун', ...dd })
await d.screenshot({ path: `${OUT}/dropdown-desktop.png` })

// 4. механизм обновления: эмулируем новую сборку на сервере
const upd = await page.evaluate(async () => {
  const known = window.localStorage.getItem('restika_build_id')
  const res = await fetch('/version.json?t=' + Date.now(), { cache: 'no-store' })
  const data = await res.json()
  return { известнаяСборка: known, сервернаяСборка: data.id, совпадают: known === data.id }
})
log.push({ step: 'проверка версии', ...upd })

log.push({ step: 'ошибки', список: errors })
console.log(JSON.stringify(log, null, 1))
await browser.close()
