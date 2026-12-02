import { chromium } from 'playwright'

const EXE = 'C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe'
const BASE = process.argv[2] || 'http://127.0.0.1:4175'

const browser = await chromium.launch({ executablePath: EXE })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const log = []
const errors = []
page.on('pageerror', (e) => errors.push(String(e).slice(0, 140)))

await page.goto(BASE + '/', { waitUntil: 'networkidle' })
await page.waitForTimeout(1200)

// t0 ставится в момент клика внутри страницы — так задержка измеряется честно
await page.evaluate(() => {
  window.__samples = []
  window.__t0 = null
  const dots = [...document.querySelectorAll('.hero__dots button')]
  dots[2].addEventListener('click', () => {
    window.__t0 = performance.now()
    const step = () => {
      const slides = [...document.querySelectorAll('.hero__slide')]
      window.__samples.push({
        t: performance.now() - window.__t0,
        op: Number(getComputedStyle(slides[2]).opacity).toFixed(3),
      })
      if (performance.now() - window.__t0 < 1600) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, { capture: true })
})

await page.click('.hero__dots button:nth-child(3)')
await page.waitForTimeout(1800)

const s = await page.evaluate(() => window.__samples)
let first = null, half = null, done = null
for (const x of s) {
  if (first === null && Number(x.op) > 0.005) first = Math.round(x.t)
  if (half === null && Number(x.op) >= 0.5) half = Math.round(x.t)
  if (done === null && Number(x.op) >= 0.99) done = Math.round(x.t)
}

const css = await page.evaluate(() => ({
  filterФото: getComputedStyle(document.querySelector('.hero__bg')).filter,
  backdrop: getComputedStyle(document.querySelector('.hero__scrim')).backdropFilter,
  переходОпacity: getComputedStyle(document.querySelector('.hero__slide')).transitionDuration,
}))

log.push({
  step: 'задержка переключения (от клика)',
  первыйКадрСИзменениемМс: first,
  половинаКроссфейдаМс: half,
  завершеноМс: done,
  вывод: first <= 40 ? 'переключение начинается сразу, задержки нет' : 'задержка ' + first + ' мс',
  ...css,
})
log.push({ step: 'ошибки', список: errors })
console.log(JSON.stringify(log, null, 1))
await browser.close()
