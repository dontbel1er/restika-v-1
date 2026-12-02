import { chromium } from 'playwright'

const EXE = 'C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe'
const BASE = process.argv[2] || 'http://127.0.0.1:4175'
const OUT = 'C:/Users/Gditneverends/AppData/Local/Temp/opencode/restika/shots'

const browser = await chromium.launch({ executablePath: EXE })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
await page.goto(BASE + '/', { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
await page.hover('.header__cat-btn')
await page.waitForTimeout(400)

const link = page.locator('.cat-dropdown__cols a').nth(2)
const box = await link.boundingBox()
const clip = { x: box.x - 10, y: box.y - 8, width: box.width + 20, height: box.height + 16 }

// старт анимации: наводим и сразу снимаем кадры
await link.hover()
const frames = []
for (const delay of [60, 120, 180, 300, 600]) {
  await page.waitForTimeout(delay === 60 ? 60 : 0)
  const st = await page.evaluate(() => {
    const a = document.querySelectorAll('.cat-dropdown__cols a')[2]
    const after = getComputedStyle(a, '::after')
    const m = new DOMMatrixReadOnly(after.transform)
    return { scaleX: Math.round(m.a * 100) / 100, толщина: after.height }
  })
  frames.push({ delay, ...st })
  await page.screenshot({ path: `${OUT}/ul-frame-${delay}.png`, clip })
  await page.waitForTimeout(delay === 60 ? 60 : delay === 120 ? 60 : delay === 180 ? 120 : delay === 300 ? 300 : 300)
}
console.log(JSON.stringify(frames, null, 1))
await browser.close()
