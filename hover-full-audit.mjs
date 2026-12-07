// Честная проверка hover-эффектов: наводим мышь на КАЖДЫЙ интерактивный элемент
// и сравниваем вычисленные стили до/после. В мобильной ширине (<=760px) меняться
// ничего не должно - вместо hover работает отклик по нажатию.
import { chromium } from 'playwright'

const EXE = 'C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe'
const BASE = process.argv[2] || 'http://127.0.0.1:4175'
const PAGES = ['/', '/catalog', '/product/1', '/cart']

const SELECTOR = [
  'a',
  'button',
  'label',
  '.product',
  '.cat',
  '.strength',
  '.brand',
  '.promo',
  '.review',
  '.faq__q',
  '.hero__dot',
  '.social',
  '.catalog__chip',
  '.cb__item',
  '.cb__chip',
  '.mobile-menu__item',
  '.filters__list label',
  '.contacts__rows a',
  '.footer li a',
].join(', ')

const snap = (el) => {
  const pick = (s) =>
    [
      s.transform,
      s.opacity,
      s.backgroundColor,
      s.color,
      s.boxShadow,
      s.textDecorationLine,
      s.borderTopColor,
      s.borderBottomColor,
      s.width,
      s.height,
      s.filter,
    ].join('~')
  const cs = getComputedStyle(el)
  return {
    self: pick(cs),
    before: pick(getComputedStyle(el, '::before')),
    after: pick(getComputedStyle(el, '::after')),
  }
}

const label = (el) =>
  el.evaluate((e) => {
    const cls = (e.getAttribute('class') || '').split(' ')[0]
    const txt = (e.textContent || '').trim().slice(0, 18)
    return `${e.tagName.toLowerCase()}${cls ? '.' + cls : ''}${txt ? ` «${txt}»` : ''}`
  })

async function auditPage(page, url, viewportH) {
  await page.goto(BASE + url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(700)
  if (viewportH <= 760) {
    const t = page.locator('.filters-toggle')
    if ((await t.count()) && (await t.first().isVisible())) {
      await t.first().click()
      await page.waitForTimeout(400)
    }
  }

  const els = await page.locator(SELECTOR).all()
  const changed = []
  let checked = 0
  for (const el of els) {
    if (checked >= 70) break
    if (!(await el.isVisible().catch(() => false))) continue
    await el.scrollIntoViewIfNeeded().catch(() => {})
    await page.waitForTimeout(60)
    const box = await el.boundingBox().catch(() => null)
    if (!box || box.width < 4 || box.height < 4) continue
    const before = await el.evaluate(snap).catch(() => null)
    if (!before) continue
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.waitForTimeout(80)
    const after = await el.evaluate(snap).catch(() => null)
    await page.mouse.move(2, 2)
    await page.waitForTimeout(40)
    if (!after) continue
    checked++
    const diff = ['self', 'before', 'after'].filter((k) => before[k] !== after[k])
    if (diff.length) changed.push({ элемент: await label(el).catch(() => '?'), что: diff.join(',') })
  }
  return { url, checked: checked, changed: changed }
}

const browser = await chromium.launch({ executablePath: EXE })

const narrow = await browser.newContext({ viewport: { width: 390, height: 844 } })
const p = await narrow.newPage()
const mob = []
for (const url of PAGES) mob.push(await auditPage(p, url, 844))

const wide = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const w = await wide.newPage()
const desk = []
for (const url of PAGES) desk.push(await auditPage(w, url, 900))

console.log('=== МОБИЛЬНАЯ ШИРИНА 390px (с настоящей мышью) ===')
for (const r of mob) {
  console.log(`${r.url}: checked ${r.checked}, изменилось ${r.changed.length}`)
  for (const c of r.changed) console.log(`   ! ${c.элемент} -> ${c.что}`)
}
const mobTotal = mob.reduce((a, r) => a + r.changed.length, 0)
console.log(`ИТОГО изменившихся на мобильном: ${mobTotal}`)

console.log()
console.log('=== ДЕСКТОП 1440px (контроль: hover должен работать) ===')
for (const r of desk) {
  console.log(`${r.url}: checked ${r.checked}, изменилось ${r.changed.length}`)
  for (const c of r.changed.slice(0, 4)) console.log(`   + ${c.элемент}`)
}
const deskTotal = desk.reduce((a, r) => a + r.changed.length, 0)
console.log(`ИТОГО изменившихся на десктопе: ${deskTotal}`)

await browser.close()
process.exit(mobTotal === 0 && deskTotal > 0 ? 0 : 1)
