import { chromium } from 'playwright'

const EXE = 'C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe'
const BASE = process.argv[2] || 'http://127.0.0.1:4175'
const log = []
const errors = []

const browser = await chromium.launch({ executablePath: EXE })
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
page.on('pageerror', (e) => errors.push(String(e).slice(0, 140)))

await page.goto(BASE + '/contacts', { waitUntil: 'networkidle' })
await page.waitForTimeout(900)
await page.locator('.contacts__actions').scrollIntoViewIfNeeded()
await page.waitForTimeout(300)

// 1. открытие
await page.locator('.contacts__actions .btn').click()
await page.waitForTimeout(400)
log.push({
  шаг: '1. открытие',
  модалка: await page.locator('.modal__box').count(),
  способы: await page.locator('.modal__option').allInnerTexts(),
  активный: await page.locator('.modal__option.is-on').innerText(),
  подписьПоля: await page.locator('.modal__box .auth__field span').nth(1).innerText(),
  плейсхолдер: await page.locator('.modal__box .auth__field input').nth(1).getAttribute('placeholder'),
})

// 2. переключение способа меняет поле
await page.locator('.modal__option', { hasText: 'Telegram' }).click()
await page.waitForTimeout(300)
log.push({
  шаг: '2. выбран Telegram',
  активный: await page.locator('.modal__option.is-on').innerText(),
  подписьПоля: await page.locator('.modal__box .auth__field span').nth(1).innerText(),
  плейсхолдер: await page.locator('.modal__box .auth__field input').nth(1).getAttribute('placeholder'),
})

// 3. пустая отправка - ошибка
await page.locator('.modal__actions .btn').first().click()
await page.waitForTimeout(300)
log.push({
  шаг: '3. отправка без контакта',
  ошибка: await page.locator('.auth__error').innerText().catch(() => 'нет'),
})

// 4. некорректный телеграм
await page.fill('.modal__box .auth__field input >> nth=1', 'ivan')
await page.locator('.modal__actions .btn').first().click()
await page.waitForTimeout(300)
log.push({ шаг: '4. телеграм без @', ошибка: await page.locator('.auth__error').innerText().catch(() => 'нет') })

// 5. корректный телеграм - успех
await page.fill('.modal__box .auth__field input >> nth=0', 'Иван Петров')
await page.fill('.modal__box .auth__field input >> nth=1', '@ivan_petrov')
await page.locator('.modal__actions .btn').first().click()
await page.waitForTimeout(500)
log.push({
  шаг: '5. отправка',
  успех: await page.locator('.modal__done h3').innerText().catch(() => 'нет'),
  текст: await page.locator('.modal__done p').innerText().catch(() => 'нет'),
})

// 6. закрытие по «Понятно»
await page.locator('.modal__done .btn').click()
await page.waitForTimeout(300)
log.push({ шаг: '6. закрытие', модалка: await page.locator('.modal__box').count() })

// 7. Escape закрывает
await page.locator('.contacts__actions .btn').click()
await page.waitForTimeout(300)
await page.keyboard.press('Escape')
await page.waitForTimeout(300)
log.push({ шаг: '7. Escape', модалка: await page.locator('.modal__box').count() })

// 8. клик вне окна закрывает
await page.locator('.contacts__actions .btn').click()
await page.waitForTimeout(300)
await page.mouse.click(30, 30)
await page.waitForTimeout(300)
log.push({ шаг: '8. клик вне окна', модалка: await page.locator('.modal__box').count() })

// 9. мобильный вид
const mctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
})
const m = await mctx.newPage()
m.on('pageerror', (e) => errors.push(String(e).slice(0, 140)))
await m.goto(BASE + '/contacts', { waitUntil: 'networkidle' })
await m.waitForTimeout(900)
await m.locator('.contacts__actions').scrollIntoViewIfNeeded()
await m.locator('.contacts__actions .btn').click()
await m.waitForTimeout(500)
const mBox = await m.locator('.modal__box').boundingBox()
log.push({
  шаг: '9. мобильный',
  ширинаОкна: Math.round(mBox.width),
  вЭкране: mBox.width <= 390 && mBox.x >= 0,
  прокруткаТела: await m.evaluate(() => document.body.style.overflow),
})
await m.screenshot({ path: 'C:/Users/Gditneverends/AppData/Local/Temp/opencode/restika/shots/modal-mobile.png' })

log.push({ шаг: 'ошибки', список: errors })
console.log(JSON.stringify(log, null, 1))
await browser.close()
