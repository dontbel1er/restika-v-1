import { chromium } from 'playwright'

const EXE = 'C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe'
const BASE = process.argv[2] || 'http://127.0.0.1:4175'
const OUT = 'C:/Users/Gditneverends/AppData/Local/Temp/opencode/restika/shots'

const browser = await chromium.launch({ executablePath: EXE })
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
const log = []
const errors = []
page.on('pageerror', (e) => errors.push(String(e).slice(0, 140)))

await page.goto(BASE + '/catalog/all', { waitUntil: 'networkidle' })
await page.waitForSelector('select.catalog__toolbar select, .catalog__toolbar > div select', { timeout: 20000 })
await page.waitForSelector('.catalog .products .product', { timeout: 20000 })
await page.waitForTimeout(400)

// 1. hover у карточек товаров убран
const card = page.locator('.catalog .products .product').first()
await card.hover()
await page.waitForTimeout(400)
log.push({
  step: '1. карточка товара при hover (десктоп)',
  transform: await card.evaluate((e) => getComputedStyle(e).transform),
  boxShadow: await card.evaluate((e) => getComputedStyle(e).boxShadow),
  ожидание: 'transform none, тени нет',
})

// 2. «Подробнее» под «Добавить в корзину»
log.push({
  step: '2. кнопки в карточке',
  ...(await page.evaluate(() => {
    const p = document.querySelector('.catalog .products .product')
    const add = p.querySelector('.product__add')
    const more = p.querySelector('.product__more')
    if (!more) return { естьПодробнее: false }
    const ar = add.getBoundingClientRect()
    const mr = more.getBoundingClientRect()
    return {
      естьПодробнее: true,
      текст: more.textContent,
      нижеКнопки: mr.top >= ar.bottom - 1,
      ссылка: more.getAttribute('href'),
    }
  })),
})

// 3. счётчик и сортировка на одной линии, сортировка справа
log.push({
  step: '3. тулбар (десктоп)',
  ...(await page.evaluate(() => {
    const count = document.querySelector('.catalog__count')
    const sel = document.querySelector('select.catalog__toolbar select, .catalog__toolbar > div select')
    const c = count.getBoundingClientRect()
    const sl = sel.getBoundingClientRect()
    return {
      наОднойЛинии: Math.abs(c.top - sl.top) < 12,
      сортировкаПравее: sl.left > c.right,
      счётчик: count.textContent.trim(),
      сортировка: sel.options[sel.selectedIndex].text,
    }
  })),
})

// 4. фото товара растянуто
log.push({
  step: '4. фото товара',
  ...(await page.evaluate(() => {
    const imgs = [...document.querySelectorAll('.catalog .products .product__img img')]
    if (!imgs.length) return { ошибка: 'нет фото' }
    const i = imgs[0]
    return {
      всего: imgs.length,
      objectFit: getComputedStyle(i).objectFit,
      заполняетБлок: Math.abs(i.getBoundingClientRect().height - i.parentElement.getBoundingClientRect().height) < 2,
    }
  })),
})
await page.screenshot({ path: `${OUT}/catalog-cards.png`, clip: { x: 300, y: 380, width: 1140, height: 600 } })

// 5. мобильный: hover-эффектов нет, апскейл при зажатии
const mob = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
const m = await mob.newPage()
await m.goto(BASE + '/catalog/all', { waitUntil: 'networkidle' })
await m.waitForSelector('select.catalog__toolbar select, .catalog__toolbar > div select', { timeout: 20000 })
await m.waitForSelector('.catalog .products .product', { timeout: 20000 })
await m.waitForTimeout(400)

const mcard = m.locator('.catalog .products .product').first()
await mcard.dispatchEvent('pointerdown', { pointerType: 'touch', isPrimary: true, pointerId: 1 })
await m.waitForTimeout(160)
const during = await mcard.evaluate((e) => ({
  transform: getComputedStyle(e).transform,
  pressed: e.classList.contains('is-pressed'),
  shadow: getComputedStyle(e).boxShadow,
}))
await m.dispatchEvent('body', 'pointerup', { pointerType: 'touch', isPrimary: true, pointerId: 1 })
await m.waitForTimeout(300)
const after = await mcard.evaluate((e) => ({
  transform: getComputedStyle(e).transform,
  shadow: getComputedStyle(e).boxShadow,
}))
log.push({ step: '5. мобильный тап по карточке', приНажатии: during, после: after })

log.push({
  step: '5b. мобильный тулбар',
  ...(await m.evaluate(() => {
    const c = document.querySelector('.catalog__count')
    const sl = document.querySelector('select.catalog__toolbar select, .catalog__toolbar > div select')
    const cr = c.getBoundingClientRect()
    const sr = sl.getBoundingClientRect()
    return {
      наОднойЛинии: Math.abs(cr.top - sr.top) < 12,
      сортировкаПравее: sr.left > cr.right,
      счётчик: c.textContent.trim(),
    }
  })),
})
await m.screenshot({ path: `${OUT}/catalog-mobile2.png` })

log.push({ step: 'ошибки', список: errors })
console.log(JSON.stringify(log, null, 1))
await browser.close()
