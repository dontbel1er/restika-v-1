import { chromium } from 'playwright'

const EXE = 'C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe'
const BASE = process.argv[2] || 'http://127.0.0.1:4175'

const browser = await chromium.launch({ executablePath: EXE })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const log = []
const errors = []
page.on('pageerror', (e) => errors.push(String(e).slice(0, 140)))

await page.goto(BASE + '/', { waitUntil: 'networkidle' })
await page.waitForTimeout(900)

const caret = () => page.evaluate(() => {
  const svg = document.querySelector('.header__cat-caret svg')
  if (!svg) return null
  const m = new DOMMatrixReadOnly(getComputedStyle(svg).transform)
  return Math.round((Math.atan2(m.b, m.a) * 180) / Math.PI)
})
const opened = () => page.locator('.cat-dropdown').count()
const btn = await page.locator('.header__cat-btn').boundingBox()

// 1. наведение → каретка вверх, панель открыта
await page.mouse.move(btn.x + btn.width / 2, btn.y + btn.height / 2, { steps: 6 })
await page.waitForTimeout(500)
log.push({ step: 'наведение', угол: await caret(), панель: await opened() })

// 2. КЛИК (баг: каретка залипала) → увести курсор → каретка обязана вернуться
await page.click('.header__cat-btn')
await page.waitForTimeout(400)
log.push({ step: 'после клика (курсор на кнопке)', угол: await caret(), панель: await opened() })

await page.mouse.move(700, 500, { steps: 20 })
await page.waitForTimeout(700)
log.push({
  step: 'после клика, курсор уведён',
  угол: await caret(),
  панель: await opened(),
  ожидаем: 'угол 0, панель закрыта',
})

// 3. повторный наведение → снова переворачивается
await page.mouse.move(btn.x + btn.width / 2, btn.y + btn.height / 2, { steps: 6 })
await page.waitForTimeout(500)
log.push({ step: 'повторное наведение', угол: await caret(), панель: await opened() })

// 4. Escape → панель закрыта, фокус снят
await page.keyboard.press('Escape')
await page.waitForTimeout(400)
log.push({
  step: 'Escape',
  панель: await opened(),
  фокусНаКнопке: await page.evaluate(() => document.activeElement?.className || null),
})

// 5. автосмена слайдов: дельта 5 с
await page.mouse.move(1380, 880) // вывести курсор за пределы hero
await page.waitForTimeout(400)
const active = () => page.evaluate(() =>
  [...document.querySelectorAll('.hero__slide')].findIndex((s) => s.classList.contains('is-active')),
)
const waitChange = async (prev) => {
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(150)
    const s = await active()
    if (s !== prev) return { s, at: Date.now() }
  }
  return null
}
const c1 = await waitChange(await active())
const c2 = c1 ? await waitChange(c1.s) : null
log.push({
  step: 'автосмена hero: интервал между кадрами',
  интервалМс: c1 && c2 ? c2.at - c1.at : null,
  ожидаемыйДиапазон: '4600–5400 мс',
})

log.push({ step: 'ошибки', список: errors })
console.log(JSON.stringify(log, null, 1))
await browser.close()
