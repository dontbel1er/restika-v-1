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
await page.waitForTimeout(800)

const open = async () => {
  await page.hover('.header__cat-btn')
  await page.waitForTimeout(350)
}
const read = () => page.evaluate(() => {
  const a = document.querySelector('.cat-dropdown__cols a')
  if (!a) return { ошибка: 'ссылка не найдена' }
  const cs = getComputedStyle(a)
  const after = getComputedStyle(a, '::after')
  const m = new DOMMatrixReadOnly(after.transform)
  return {
    цветТекста: cs.color,
    подчёркиваниеМасштабX: Math.round(m.a * 100) / 100,
    ширинаСсылки: Math.round(a.getBoundingClientRect().width),
    строк: [...a.getClientRects()].length,
    длительностьПерехода: after.transitionDuration,
  }
})

await open()
log.push({ step: '1. без наведения', ...(await read()) })

await page.locator('.cat-dropdown__cols a').first().hover()
await page.waitForTimeout(70)
log.push({ step: '2. наведение (в процессе)', ...(await read()) })

await page.waitForTimeout(400)
const full = await read()
log.push({ step: '3. наведение (конец анимации)', ...full })

// покрытие: линия (::after на всю ширину ссылки) против ширины текста
const cover = await page.evaluate(() => {
  const out = []
  for (const a of document.querySelectorAll('.cat-dropdown__cols a')) {
    const r = a.getBoundingClientRect()
    const after = getComputedStyle(a, '::after')
    out.push({
      текст: a.textContent.slice(0, 24),
      строк: [...a.getClientRects()].length,
      ширинаТекста: Math.round(r.width),
      линияLeft: after.left,
      линияRight: after.right,
      покрываетПолностью: after.left === '0px' && after.right === '0px',
    })
  }
  return out
})
log.push({
  step: '4. покрытие текста у всех пунктов',
  многострочных: cover.filter((c) => c.строк > 1).length,
  покрываютПолностью: cover.filter((c) => c.покрываетПолностью).length,
  всего: cover.length,
  примеры: cover.slice(0, 3),
})

await page.mouse.move(700, 620)
await page.waitForTimeout(400)
await open()
log.push({ step: '5. курсор ушёл (линия схлопнулась)', ...(await read()) })

await page.screenshot({ path: `${OUT}/dropdown-underline.png`, clip: { x: 180, y: 60, width: 700, height: 300 } })
log.push({ step: 'ошибки', список: errors })
console.log(JSON.stringify(log, null, 1))
await browser.close()
