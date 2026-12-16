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
  serviceWorkers: 'allow',
})
const page = await ctx.newPage()
const log = []
const errors = []
page.on('pageerror', (e) => errors.push('PAGEERROR ' + String(e).slice(0, 140)))

await page.goto(BASE + '/', { waitUntil: 'networkidle' })
await page.waitForTimeout(2200)

// 1. PWA: service worker + манифест + иконки
const pwa = await page.evaluate(async () => {
  const regs = await navigator.serviceWorker.getRegistrations()
  const link = document.querySelector('link[rel=manifest]')
  const res = await fetch(link.href)
  const m = await res.json()
  const iconChecks = await Promise.all(
    m.icons.map(async (i) => {
      const r = await fetch(i.src)
      return { src: i.src.split('/').pop(), status: r.status, type: r.headers.get('content-type') }
    }),
  )
  return {
    sw: { count: regs.length, state: regs[0]?.active?.state },
    manifest: { display: m.display, icons: m.icons.length, shortcuts: m.shortcuts.length },
    icons: iconChecks,
    themeColor: document.querySelector('meta[name=theme-color]')?.content,
    appleIcon: !!document.querySelector('link[rel=apple-touch-icon]'),
  }
})
log.push({ step: 'PWA', ...pwa })

// 2. мобильные тач-таргеты не меньше 44px
const small = await page.evaluate(() => {
  const bad = []
  for (const el of document.querySelectorAll('button, a.btn, .cart-btn, .product__add, .faq__q')) {
    if (el.classList.contains('hero__dot')) continue
    const r = el.getBoundingClientRect()
    if (r.width > 0 && r.height > 0 && r.height < 40) bad.push({ el: el.className || el.tagName, h: Math.round(r.height) })
  }
  return bad.slice(0, 6)
})
log.push({ step: 'мелкие тач-таргеты (<40px)', список: small })

// 3. мобильный каталог: сайдбар с фильтрами, выбор линейки
await page.goto(BASE + '/catalog/all?filters=1', { waitUntil: 'networkidle' })
await page.waitForTimeout(600)
await page.click('.filters-toggle')
await page.waitForTimeout(400)
const modesWork = await page.evaluate(() => ({
  сайдбар: !!document.querySelector('.filters'),
  групп: [...document.querySelectorAll('.filters__group .filters__label')].map((e) =>
    e.textContent.replace(/\s*\+\s*$/, '').trim(),
  ),
  линеек: document.querySelectorAll('.filters__thumb').length,
}))
// раскрываем «Линейка» и выбираем линейку — товаров должно стать меньше
const lineyka = page.locator('.filters__group[data-group="collection"]')
if (!(await lineyka.evaluate((el) => el.classList.contains('is-open')))) {
  await lineyka.locator('.filters__label').click()
  await page.waitForTimeout(400)
}
const beforePick = await page.locator('.product').count()
await page.locator('.filters__thumb').first().click()
await page.waitForTimeout(400)
const catalogOk = await page.evaluate(() => ({
  чипов: document.querySelectorAll('.catalog__chip').length,
  товаров: document.querySelectorAll('.product').length,
}))
log.push({ step: 'мобильный каталог', ...modesWork, ...catalogOk, былоТоваров: beforePick })
await page.screenshot({ path: `${OUT}/pwa-catalog-mobile.png` })

// 4. корзина: добавить на мобильном, перейти, вернуться
await page.locator('.product__add').first().click()
await page.waitForTimeout(400)
await page.click('.cart-btn')
await page.waitForTimeout(700)
log.push({
  step: 'корзина на мобильном',
  строк: await page.locator('.cart__row').count(),
  счётчик: await page.locator('.cart-btn__count').innerText(),
})
await page.screenshot({ path: `${OUT}/pwa-cart-mobile.png` })

// 5. офлайн после визита в каталог
await page.goto(BASE + '/catalog/all', { waitUntil: 'networkidle' })
await page.waitForTimeout(1000)
await ctx.setOffline(true)
await page.reload({ waitUntil: 'domcontentloaded' }).catch(() => {})
await page.waitForTimeout(1600)
log.push({
  step: 'офлайн (повторный вход)',
  h1: await page.locator('h1').first().innerText(),
  товаров: await page.locator('.product').count(),
  баннер: await page.locator('.pwa-offline').count(),
})
await page.screenshot({ path: `${OUT}/pwa-offline-2.png` })
await ctx.setOffline(false)

log.push({ step: 'ошибки страницы', список: errors })
console.log(JSON.stringify(log, null, 1))
await browser.close()
