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
await page.waitForTimeout(900)

const active = () => page.evaluate(() =>
  [...document.querySelectorAll('.hero__slide')].findIndex((s) => s.classList.contains('is-active')),
)
const fill = () => page.evaluate(() => {
  const f = document.querySelector('.hero__dot.is-active .hero__dot__fill')
  if (!f) return null
  const a = f.getAnimations()[0]
  return { w: Math.round(f.getBoundingClientRect().width * 10) / 10, t: a ? Math.round(a.currentTime) : null }
})

// 1. дельта автосмены
const s0 = await active()
await page.waitForTimeout(2000)
const f1 = await fill()
log.push({ step: 'через 2 с после загрузки', слайд: (await active()) + 1, заполнение: f1 })

await page.waitForTimeout(6000)
const s1 = await active()
log.push({ step: 'через 8 с', слайд: s1 + 1, сменился: s1 !== s0 })

// точный интервал между двумя автоматическими сменами
const t0 = Date.now()
const prev = await active()
let delta = null
for (let i = 0; i < 40; i++) {
  await page.waitForTimeout(200)
  const a = await active()
  if (a !== prev) { delta = Date.now() - t0; break }
}
log.push({ step: 'интервал автосмены', мс: delta, ожидаемыйДиапазон: '7200–7800 мс' })

// 2. ручное перелистывание сбрасывает таймер
await page.click('.hero__dots button:nth-child(3)')
await page.waitForTimeout(150)
const afterClick = await fill()
const slideAfterClick = await active()
log.push({
  step: 'сразу после ручного клика',
  слайд: slideAfterClick + 1,
  заполнениеPx: afterClick?.w,
  анимацияМс: afterClick?.t,
  ожидание: 'заполнение ≈ 0, анимация только стартовала',
})

// 3. сброс: с момента клика прошло 6 с — слайд ещё НЕ должен смениться
await page.waitForTimeout(6000)
const mid = await active()
log.push({
  step: '6 с после ручного клика',
  слайд: (await active()) + 1,
  сменилсяРаньшеСрока: mid !== slideAfterClick,
  ожидание: 'сменилсяРаньшеСрока = false',
})

// 4. через 7.5 с после клика — смена произошла
await page.waitForTimeout(2000)
const after = await active()
log.push({
  step: '8 с после ручного клика',
  слайд: after + 1,
  сменился: after !== slideAfterClick,
})

// 5. клик по активной точке тоже сбрасывает
await page.click('.hero__dots button:nth-child(3)')
await page.waitForTimeout(200)
const same = await fill()
log.push({ step: 'клик по активной точке', заполнениеPx: same?.w, анимацияМс: same?.t })

await page.screenshot({ path: `${OUT}/hero-dots.png`, clip: { x: 40, y: 700, width: 400, height: 80 } })
log.push({ step: 'ошибки', список: errors })
console.log(JSON.stringify(log, null, 1))
await browser.close()
