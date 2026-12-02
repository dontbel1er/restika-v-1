import { chromium } from 'playwright'

const EXE = 'C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe'
const BASE = process.argv[2] || 'http://127.0.0.1:4175'
const OUT = 'C:/Users/Gditneverends/AppData/Local/Temp/opencode/restika/shots'

const browser = await chromium.launch({ executablePath: EXE })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const log = []
const errors = []
page.on('pageerror', (e) => errors.push(String(e).slice(0, 140)))

await page.goto(BASE + '/', { waitUntil: 'networkidle' })
await page.waitForTimeout(1200)

const state = () => page.evaluate(() => {
  const slides = [...document.querySelectorAll('.hero__slide')]
  const active = slides.findIndex((s) => s.classList.contains('is-active'))
  const dots = [...document.querySelectorAll('.hero__dots button')]
  return {
    активный: active + 1,
    всегоСлайдов: slides.length,
    фон: getComputedStyle(slides[active].querySelector('.hero__bg')).backgroundImage.split('/').pop(),
    точкаАктивна: dots.findIndex((d) => d.classList.contains('on')) + 1,
    заголовок: document.querySelector('.hero h1')?.textContent.trim().slice(0, 42),
    стрелки: document.querySelectorAll('.hero__nav').length,
  }
})

log.push({ step: 'старт', ...(await state()) })

// 1. ручное переключение — стрелка «вперёд»
await page.click('.hero__nav--next')
await page.waitForTimeout(1100)
log.push({ step: 'стрелка «вперёд»', ...(await state()) })
await page.screenshot({ path: `${OUT}/hero-slide2.png` })

// 2. стрелка «назад»
await page.click('.hero__nav--prev')
await page.waitForTimeout(1100)
log.push({ step: 'стрелка «назад»', ...(await state()) })

// 3. клик по точке
await page.click('.hero__dots button:nth-child(3)')
await page.waitForTimeout(1100)
log.push({ step: 'клик по 3-й точке', ...(await state()) })
await page.screenshot({ path: `${OUT}/hero-slide3.png` })

// 4. автосмена (ждём цикл 6.5 с), курсор уведён — паузы нет
await page.mouse.move(1300, 800)
await page.waitForTimeout(7500)
log.push({ step: 'автосмена через 7.5 с', ...(await state()) })

// 5. наведение на hero не блокирует смену кадров (пауза убрана)
await page.mouse.move(700, 400)
const before = await state()
await page.waitForTimeout(8000)
const after = await state()
log.push({
  step: 'наведение на hero не останавливает ротацию',
  изменилось: before.активный !== after.активный,
  активный: after.активный,
  ожидание: 'изменилось = true',
})

// 6. мобильный вид: стрелок нет, точки есть
const mob = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
const m = await mob.newPage()
await m.goto(BASE + '/', { waitUntil: 'networkidle' })
await m.waitForTimeout(1000)
const mobile = await m.evaluate(() => ({
  стрелкиВидны: [...document.querySelectorAll('.hero__nav')].filter((n) => getComputedStyle(n).display !== 'none').length,
  точек: document.querySelectorAll('.hero__dots button').length,
  слайдов: document.querySelectorAll('.hero__slide').length,
}))
log.push({ step: 'мобильный', ...mobile })
await m.screenshot({ path: `${OUT}/hero-mobile.png` })

log.push({ step: 'ошибки', список: errors })
console.log(JSON.stringify(log, null, 1))
await browser.close()
