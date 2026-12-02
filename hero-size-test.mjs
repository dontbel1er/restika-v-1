import { chromium } from 'playwright'

const EXE = 'C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe'
const BASE = process.argv[2] || 'http://127.0.0.1:4175'
const OUT = 'C:/Users/Gditneverends/AppData/Local/Temp/opencode/restika/shots'

const browser = await chromium.launch({ executablePath: EXE })
const log = []
const errors = []

// --- десктоп ---
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
page.on('pageerror', (e) => errors.push('desktop ' + String(e).slice(0, 120)))
await page.goto(BASE + '/', { waitUntil: 'networkidle' })
await page.waitForTimeout(900)

const heights = []
for (let i = 0; i < 3; i++) {
  await page.click(`.hero__dots button:nth-child(${i + 1})`)
  await page.waitForTimeout(600)
  heights.push(await page.evaluate(() => ({
    hero: Math.round(document.querySelector('.hero').getBoundingClientRect().height),
    page: Math.round(document.body.scrollHeight),
    zoom: getComputedStyle(document.querySelector('.hero__bg')).transform,
  })))
}
log.push({ step: 'десктоп: размеры по слайдам', ...heights })
await page.click('.hero__dots button:nth-child(2)')
await page.waitForTimeout(900)
await page.screenshot({ path: `${OUT}/hero-fixed.png` })

// --- мобильный ---
const mob = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
const m = await mob.newPage()
m.on('pageerror', (e) => errors.push('mobile ' + String(e).slice(0, 120)))
await m.goto(BASE + '/', { waitUntil: 'networkidle' })
await m.waitForTimeout(900)
const mh = []
for (let i = 0; i < 3; i++) {
  await m.click(`.hero__dots button:nth-child(${i + 1})`)
  await m.waitForTimeout(600)
  mh.push(await m.evaluate(() => ({
    hero: Math.round(document.querySelector('.hero').getBoundingClientRect().height),
    page: Math.round(document.body.scrollHeight),
  })))
}
log.push({ step: 'мобильный: размеры по слайдам', ...mh })
await m.screenshot({ path: `${OUT}/hero-fixed-mobile.png` })

log.push({ step: 'ошибки', список: errors })
console.log(JSON.stringify(log, null, 1))
await browser.close()
