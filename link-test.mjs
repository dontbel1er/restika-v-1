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
await page.waitForTimeout(600)

// раскрыть группу, если она ещё закрыта (теперь несколько групп могут быть открыты)
const ensureOpen = async (index) => {
  const g = page.locator('.filters__group').nth(index)
  const isOpen = await g.evaluate((el) => el.classList.contains('is-open'))
  if (!isOpen) {
    await g.locator('.filters__label').click()
    await page.waitForTimeout(300)
  }
}

const readState = () =>
  page.evaluate(() => {
    const groups = [...document.querySelectorAll('.filters__group')]
    const rows = (g) =>
      [...g.querySelectorAll('.filters__list label')].map((l) => ({
        текст: (l.querySelector('.filters__name')?.textContent || l.textContent).trim(),
        активна: !l.classList.contains('is-disabled'),
        выбрана: !!l.querySelector('input')?.checked,
        inputЗаблокирован: !!l.querySelector('input')?.disabled,
      }))
    return {
      порядок: groups.map((g) => g.querySelector('.filters__label')?.textContent.replace(/\+/g, '').trim()),
      линейки: groups[0] ? rows(groups[0]) : [],
      бренды: groups[1] ? rows(groups[1]) : [],
      товаров: document.querySelectorAll('.catalog .products .product').length,
    }
  })

// 1. порядок фильтров: Линейка -> Бренд -> остальные
const s0 = await readState()
log.push({ step: '1. порядок фильтров', группы: s0.порядок })

// 2. открываем группу «Бренд» и выбираем бренд
await ensureOpen(1)
const brandList = s0.бренды
const target = brandList.find((b) => b.активна)
await page
  .locator('.filters__group')
  .nth(1)
  .locator('.filters__list label')
  .filter({ hasText: target.текст })
  .first()
  .click()
await page.waitForTimeout(500)

const s1 = await readState()
log.push({
  step: `2. выбран бренд «${target.текст}»`,
  неактивныхЛинеек: s1.линейки.filter((l) => !l.активна).length,
  изНихЗаблокированы: s1.линейки.filter((l) => l.inputЗаблокирован).length,
  активныхЛинеек: s1.линейки.filter((l) => l.активна).map((l) => l.текст),
  неактивныхБрендов: s1.бренды.filter((b) => !b.активна).length,
  товаров: s1.товаров,
})
await page.screenshot({ path: `${OUT}/catalog-linked.png`, clip: { x: 40, y: 280, width: 420, height: 580 } })

// 3. выбираем линейку (она содержит выбранный бренд) - чужие бренды должны погаснуть
await ensureOpen(0)
const allowed = s1.линейки.find((l) => l.активна)
await page
  .locator('.filters__group')
  .nth(0)
  .locator('.filters__list label')
  .filter({ hasText: allowed.текст })
  .first()
  .click()
await page.waitForTimeout(500)

const s2 = await readState()
log.push({
  step: `3. выбрана линейка «${allowed.текст}»`,
  неактивныхБрендов: s2.бренды.filter((b) => !b.активна).length,
  изНихЗаблокированы: s2.бренды.filter((b) => b.inputЗаблокирован).length,
  выбранныйБрендОстался: s2.бренды.filter((b) => b.выбрана).map((b) => b.текст),
  товаров: s2.товаров,
})

// 4. сброс
await page.locator('.filters__head button', { hasText: 'Сбросить' }).click()
await page.waitForTimeout(450)
const s3 = await readState()
log.push({
  step: '4. сброс',
  активныхЛинеек: s3.линейки.filter((l) => l.активна).length,
  активныхБрендов: s3.бренды.filter((b) => b.активна).length,
  товаров: s3.товаров,
})

log.push({ step: 'ошибки', список: errors })
console.log(JSON.stringify(log, null, 1))
await browser.close()
