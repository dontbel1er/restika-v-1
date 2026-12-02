import { chromium } from 'playwright'

const EXE = 'C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe'
const BASE = process.argv[2] || 'http://127.0.0.1:4175'
const log = []

const browser = await chromium.launch({ executablePath: EXE })
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
  serviceWorkers: 'allow',
})
const page = await ctx.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e).slice(0, 140)))

await page.goto(BASE + '/', { waitUntil: 'networkidle' })
await page.waitForTimeout(2500)

log.push({
  step: 'свежая загрузка',
  баннерПоказан: await page.locator('.build-banner').count(),
  buildВШапке: await page.locator('.header__build').innerText(),
})

// имитируем: сервер отдаёт новую сборку, а страница загружена со старой
await page.evaluate(() => {
  const orig = window.fetch
  window.fetch = function (url, opts) {
    if (String(url).includes('version.json')) {
      return Promise.resolve(new Response(JSON.stringify({ id: 'NEWER-BUILD-999', builtAt: '' }), { headers: { 'Content-Type': 'application/json' } }))
    }
    return orig.apply(this, arguments)
  }
})
await page.waitForTimeout(2200)
const banner = await page.locator('.build-banner').count()
log.push({ step: 'сервер отдаёт новую сборку', баннерПоказан: banner })

if (banner) {
  await page.screenshot({ path: 'C:/Users/Gditneverends/AppData/Local/Temp/opencode/restika/shots/build-banner.png' })
}

log.push({ step: 'ошибки', список: errors })
console.log(JSON.stringify(log, null, 1))
await browser.close()
