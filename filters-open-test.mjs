import { chromium } from 'playwright'

const EXE = 'C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe'
const BASE = process.argv[2] || 'http://127.0.0.1:4175'
const OUT = 'C:/Users/Gditneverends/AppData/Local/Temp/opencode/restika/shots'

const browser = await chromium.launch({ executablePath: EXE })
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
const log = []
const errors = []
page.on('pageerror', (e) => errors.push(String(e).slice(0, 140)))

await page.goto(BASE + '/catalog/all?filters=1', { waitUntil: 'networkidle' })
await page.waitForSelector('.filters')
await page.waitForTimeout(500)

const groups = page.locator('.filters__group')
const state = async () => {
  const out = []
  const n = await groups.count()
  for (let i = 0; i < n; i++) {
    const g = groups.nth(i)
    out.push({
      название: (await g.locator('.filters__label').innerText()).replace('+', '').trim(),
      открыта: await g.locator('.filters__list').isVisible(),
    })
  }
  return out
}

// группы ищем по метке data-group - иначе поиск по тексту путает группы
// (например, «Бренд» встречается в подсказке про подкатегории)
const groupByName = (name) =>
  page.locator(`.filters__group[data-group="${name}"]`)

log.push({ step: '1. старт', группы: await state() })

// раскрываем «Бренд» - «Линейка» должна остаться открытой
await groupByName('brand').locator('.filters__label').click()
await page.waitForTimeout(300)
log.push({ step: '2. раскрыт «Бренд»', группы: await state() })

// раскрываем «Категория»
await groupByName('cat').locator('.filters__label').click()
await page.waitForTimeout(300)
const s3 = await state()
log.push({ step: '3. раскрыта «Категория»', группы: s3, открытых: s3.filter((g) => g.открыта).length })

// и «Наличие»
await groupByName('stock').locator('.filters__label').click()
await page.waitForTimeout(300)
const s4 = await state()
log.push({ step: '4. раскрыто «Наличие»', открытых: s4.filter((g) => g.открыта).length })

// закрываем «Бренд» - остальные должны остаться открытыми
await groupByName('brand').locator('.filters__label').click()
await page.waitForTimeout(300)
const s5 = await state()
log.push({ step: '5. «Бренд» закрыт', группы: s5, открытых: s5.filter((g) => g.открыта).length })

await page.screenshot({ path: `${OUT}/filters-multi.png`, clip: { x: 40, y: 260, width: 420, height: 700 } })

log.push({ step: 'ошибки', список: errors })
console.log(JSON.stringify(log, null, 1))
await browser.close()
