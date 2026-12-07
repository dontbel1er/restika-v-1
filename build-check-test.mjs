import { chromium } from 'playwright'

const EXE = 'C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe'
const BASE = process.argv[2] || 'http://127.0.0.1:4175'
const OUT = 'C:/Users/Gditneverends/AppData/Local/Temp/opencode/restika/shots'
const log = []

const browser = await chromium.launch({ executablePath: EXE })
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  serviceWorkers: 'allow',
})
const page = await ctx.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e).slice(0, 140)))

await page.goto(BASE + '/', { waitUntil: 'networkidle' })
await page.waitForTimeout(2500)

log.push({
  step: '1. свежая загрузка',
  баннерСборки: await page.locator('.build-banner').count(),
  плашкаОбновления: await page.locator('.pwa-update').count(),
  текстПлашки: (await page.locator('.pwa-update').allInnerTexts()).join(' | '),
  idСборкиВСтранице: await page.getAttribute('meta[name="build-id"]', 'content'),
})

// эмулируем: на сервере уже новая сборка
await page.evaluate(() => {
  window.__probe = 'старая страница'
  const orig = window.fetch
  window.fetch = function (url, opts) {
    if (String(url).includes('version.json')) {
      return Promise.resolve(
        new Response(JSON.stringify({ id: 'NEWER-BUILD-999', builtAt: '' }), {
          headers: { 'Content-Type': 'application/json' },
        }),
      )
    }
    return orig.apply(this, arguments)
  }
  // инициируем проверку версии (хук слушает visibilitychange)
  document.dispatchEvent(new Event('visibilitychange'))
})
await page.waitForTimeout(3000)

const probe = await page.evaluate(() => window.__probe || null)
log.push({
  step: '2. сервер отдаёт новую сборку',
  баннерСборки: await page.locator('.build-banner').count(),
  плашкаОбновления: await page.locator('.pwa-update').count(),
  перезагрузиласьТихо: probe === null,
  маркер: probe || 'страница перезагружена',
})

await page.screenshot({ path: `${OUT}/no-build-banner.png` })

log.push({ step: '3. ошибки', список: errors })
console.log(JSON.stringify(log, null, 1))
await browser.close()
