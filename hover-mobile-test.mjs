import { chromium } from 'playwright'

const EXE = 'C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe'
const BASE = process.argv[2] || 'http://127.0.0.1:4175'

const browser = await chromium.launch({ executablePath: EXE })
const log = []

// --- узкое окно, обычная мышь (как в браузере на десктопе) ---
const narrow = await browser.newContext({ viewport: { width: 390, height: 844 } })
const p = await narrow.newPage()
await p.goto(BASE + '/catalog', { waitUntil: 'networkidle' })
await p.waitForSelector('.catalog .products .product')
await p.waitForTimeout(500)

log.push({
  шаг: 'узкое окно (390px), мышь',
  hoverУстройство: await p.evaluate(() => matchMedia('(hover: hover)').matches),
  ширина: await p.evaluate(() => window.innerWidth),
})

// 1. hover-эффект не применяется (тень/подъём)
const card = p.locator('.catalog .products .product').first()
await card.hover()
await p.waitForTimeout(400)
log.push({
  шаг: 'карточка при наведении мышью в узком окне',
  transform: await card.evaluate((e) => getComputedStyle(e).transform),
  boxShadow: await card.evaluate((e) => getComputedStyle(e).boxShadow),
  ожидание: 'transform none, тени нет',
})

// 2. апскейл по нажатию мышью
await card.dispatchEvent('pointerdown', { pointerType: 'mouse', isPrimary: true, pointerId: 1 })
await p.waitForTimeout(180)
const during = await card.evaluate((e) => ({
  transform: getComputedStyle(e).transform,
  pressed: e.classList.contains('is-pressed'),
}))
await p.dispatchEvent('body', 'pointerup', { pointerType: 'mouse', isPrimary: true, pointerId: 1 })
await p.waitForTimeout(300)
const after = await card.evaluate((e) => ({
  transform: getComputedStyle(e).transform,
  shadow: getComputedStyle(e).boxShadow,
}))
log.push({ шаг: 'нажатие мышью в узком окне', приНажатии: during, после: after })

// 3. кнопка «Добавить в корзину» и бургер
const add = p.locator('.product__add').first()
await add.dispatchEvent('pointerdown', { pointerType: 'mouse', isPrimary: true, pointerId: 1 })
await p.waitForTimeout(160)
log.push({
  шаг: 'кнопка «в корзину» при нажатии',
  transform: await add.evaluate((e) => getComputedStyle(e).transform),
})
await p.dispatchEvent('body', 'pointerup', { pointerType: 'mouse', isPrimary: true, pointerId: 1 })

const burger = p.locator('.burger')
await burger.dispatchEvent('pointerdown', { pointerType: 'mouse', isPrimary: true, pointerId: 1 })
await p.waitForTimeout(160)
log.push({
  шаг: 'бургер при нажатии',
  transform: await burger.evaluate((e) => getComputedStyle(e).transform),
  фон: await burger.evaluate((e) => getComputedStyle(e).backgroundColor),
})
await p.dispatchEvent('body', 'pointerup', { pointerType: 'mouse', isPrimary: true, pointerId: 1 })

// --- широкий экран: hover работает как раньше, апскейла нет ---
const wide = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const w = await wide.newPage()
await w.goto(BASE + '/catalog', { waitUntil: 'networkidle' })
await w.waitForSelector('.catalog .products .product')
await w.waitForTimeout(400)
const wcard = w.locator('.catalog .products .product').first()
await wcard.hover()
await w.waitForTimeout(350)
const wHover = await wcard.evaluate((e) => ({
  transform: getComputedStyle(e).transform,
  shadow: getComputedStyle(e).boxShadow.slice(0, 24),
}))
await wcard.dispatchEvent('pointerdown', { pointerType: 'mouse', isPrimary: true, pointerId: 1 })
await w.waitForTimeout(160)
const wPress = await wcard.evaluate((e) => ({
  transform: getComputedStyle(e).transform,
  pressed: e.classList.contains('is-pressed'),
}))
log.push({ шаг: 'широкий экран (1440px)', hover: wHover, приНажатии: wPress, ожидание: 'hover работает, апскейла нет' })

console.log(JSON.stringify(log, null, 1))
await browser.close()
