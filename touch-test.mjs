import { chromium, devices } from 'playwright'

const b = await chromium.launch({ executablePath: 'C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe' })
const ctx = await b.newContext({ ...devices['iPhone 13'] })
const p = await ctx.newPage()
await p.goto('http://127.0.0.1:4175/', { waitUntil: 'networkidle' })
await p.waitForTimeout(1200)

console.log('медиа:', JSON.stringify(await p.evaluate(() => ({
  hoverNone: matchMedia('(hover: none)').matches,
  pointerCoarse: matchMedia('(pointer: coarse)').matches,
}))))

const press = async (sel, label) => {
  const el = p.locator(sel).first()
  const before = await el.evaluate((e) => getComputedStyle(e).transform)
  await el.dispatchEvent('pointerdown', { pointerType: 'touch', isPrimary: true, pointerId: 1 })
  await p.waitForTimeout(180)
  const during = await el.evaluate((e) => ({ transform: getComputedStyle(e).transform, pressed: e.classList.contains('is-pressed') }))
  await p.dispatchEvent('body', 'pointerup', { pointerType: 'touch', isPrimary: true, pointerId: 1 })
  await p.waitForTimeout(350)
  const after = await el.evaluate((e) => ({ transform: getComputedStyle(e).transform, pressed: e.classList.contains('is-pressed') }))
  console.log(`${label}: до=${before} | при нажатии=${during.transform} (класс: ${during.pressed}) | после=${after.transform} (класс: ${after.pressed})`)
}

await press('.product', 'карточка товара')
await press('.brand', 'плитка бренда')
await press('.faq__q', 'вопрос FAQ')
await press('.product__add', 'кнопка «в корзину»')

await p.click('.burger')
await p.waitForTimeout(400)
await press('.mobile-menu__item', 'пункт меню')

// десктоп: pointerType mouse — эффекта быть не должно
const desk = await b.newContext({ viewport: { width: 1440, height: 900 } })
const d = await desk.newPage()
await d.goto('http://127.0.0.1:4175/', { waitUntil: 'networkidle' })
await d.waitForTimeout(1000)
const el = d.locator('.product').first()
await el.dispatchEvent('pointerdown', { pointerType: 'mouse', isPrimary: true, pointerId: 1 })
await d.waitForTimeout(150)
console.log('десктоп (мышь):', JSON.stringify(await el.evaluate((e) => ({ pressed: e.classList.contains('is-pressed'), transform: getComputedStyle(e).transform }))))

await b.close()
