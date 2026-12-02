import { chromium } from 'playwright'

const EXE = 'C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe'
const BASE = process.argv[2] || 'http://127.0.0.1:4175'

const browser = await chromium.launch({ executablePath: EXE })
const out = {}

for (const [name, vp] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: name === 'mobile', hasTouch: name === 'mobile' })
  const page = await ctx.newPage()
  await page.goto(BASE + '/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(1000)

  const rows = []
  for (let i = 0; i < 3; i++) {
    await page.click(`.hero__dots button:nth-child(${i + 1})`)
    await page.waitForTimeout(500)
    const m = await page.evaluate(() => {
      const hero = document.querySelector('.hero')
      const content = document.querySelector('.hero__content')
      const inner = document.querySelector('.hero__inner')
      return {
        hero: Math.round(hero.getBoundingClientRect().height),
        content: Math.round(content.getBoundingClientRect().height),
        inner: Math.round(inner.getBoundingClientRect().height),
        title: document.querySelector('.hero h1')?.textContent.slice(0, 24),
        переполнение: Math.round(content.getBoundingClientRect().bottom - inner.getBoundingClientRect().bottom),
        обрезан: content.getBoundingClientRect().bottom > inner.getBoundingClientRect().bottom + 1,
      }
    })
    rows.push(m)
  }
  out[name] = rows
  await ctx.close()
}

console.log(JSON.stringify(out, null, 1))
await browser.close()
