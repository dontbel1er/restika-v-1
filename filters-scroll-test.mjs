import { chromium } from 'playwright'

const EXE = 'C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe'
const BASE = process.argv[2] || 'http://127.0.0.1:4175'
const OUT = 'C:/Users/Gditneverends/AppData/Local/Temp/opencode/restika/shots'

const browser = await chromium.launch({ executablePath: EXE })
const log = []
const errors = []

// ---------- десктоп ----------
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
page.on('pageerror', (e) => errors.push(String(e).slice(0, 140)))
await page.goto(BASE + '/catalog/all?filters=1', { waitUntil: 'networkidle' })
await page.waitForSelector('.filters')
await page.waitForTimeout(500)

const groups = page.locator('.filters__group')
// группы ищем по метке data-group - иначе поиск по тексту путает группы
const groupByName = (name) => page.locator(`.filters__group[data-group="${name}"]`)
// раскрываем «Категория», «Бренд», «Линейка»
for (const name of ['cat', 'brand', 'collection']) {
  const g = groupByName(name)
  const open = await g.evaluate((el) => el.classList.contains('is-open'))
  if (!open) await g.locator('.filters__label').click()
  await page.waitForTimeout(200)
}

log.push({
  step: '1. десктоп: колонка после раскрытия 3 групп',
  ...(await page.evaluate(() => {
    const el = document.querySelector('.filters')
    const r = el.getBoundingClientRect()
    return {
      высотаКолонки: Math.round(r.height),
      высотаЭкрана: window.innerHeight,
      колонкаВышеЭкрана: r.height > window.innerHeight,
      прокручивается: el.scrollHeight > el.clientHeight + 2,
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
    }
  })),
})

// прокручиваем колонку вниз и проверяем, что «Наличие» доступно
await page.evaluate(() => {
  const el = document.querySelector('.filters')
  el.scrollTop = el.scrollHeight
})
await page.waitForTimeout(400)
const last = groupByName('stock')
const box = await last.locator('.filters__label').boundingBox()
const inViewport = box ? box.y >= 0 && box.y + box.height <= 900 : false
log.push({ step: '2. десктоп: «Наличие» после прокрутки колонки', вЭкране: inViewport, y: box ? Math.round(box.y) : null })

await last.locator('.filters__label').click()
await page.waitForTimeout(300)
log.push({
  step: '3. десктоп: «Наличие» раскрылась',
  открыта: await last.evaluate((el) => el.classList.contains('is-open')),
})
await page.screenshot({ path: `${OUT}/filters-scroll-desktop.png` })

// ---------- мобильный ----------
const mctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
})
const m = await mctx.newPage()
m.on('pageerror', (e) => errors.push(String(e).slice(0, 140)))
await m.goto(BASE + '/catalog/all?filters=1', { waitUntil: 'networkidle' })
await m.waitForSelector('.filters-toggle')
await m.click('.filters-toggle')
await m.waitForTimeout(400)

const mgroups = m.locator('.filters__group')
const mgroupByName = (name) => m.locator(`.filters__group[data-group="${name}"]`)
for (const name of ['cat', 'brand']) {
  const g = mgroupByName(name)
  const open = await g.evaluate((el) => el.classList.contains('is-open'))
  if (!open) await g.locator('.filters__label').click()
  await m.waitForTimeout(200)
}

log.push({
  step: '4. мобильный: панель фильтров',
  ...(await m.evaluate(() => {
    const el = document.querySelector('.filters')
    const cs = getComputedStyle(el)
    return { position: cs.position, maxHeight: cs.maxHeight, overflow: cs.overflow }
  })),
})

// прокручиваем страницу до конца панели и кликаем «Наличие»
await m.evaluate(() => {
  const el = document.querySelector('.filters')
  window.scrollTo(0, el.offsetTop + el.offsetHeight - window.innerHeight + 60)
})
await m.waitForTimeout(400)
const mbox = await mgroupByName('stock').locator('.filters__label').boundingBox()
log.push({
  step: '5. мобильный: «Наличие» доступна после прокрутки страницы',
  вЭкране: mbox ? mbox.y >= 0 && mbox.y + mbox.height <= 844 : false,
  y: mbox ? Math.round(mbox.y) : null,
})
await mgroupByName('stock').locator('.filters__label').click()
await m.waitForTimeout(300)
log.push({
  step: '6. мобильный: «Наличие» раскрылась',
  открыта: await mgroupByName('stock').evaluate((el) => el.classList.contains('is-open')),
})
await m.screenshot({ path: `${OUT}/filters-scroll-mobile.png` })

log.push({ step: 'ошибки', список: errors })
console.log(JSON.stringify(log, null, 1))
await browser.close()
