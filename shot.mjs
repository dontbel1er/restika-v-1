import { chromium } from 'playwright'
import { mkdirSync } from 'fs'

const OUT = 'C:/Users/Gditneverends/AppData/Local/Temp/opencode/restika/shots'
mkdirSync(OUT, { recursive: true })

const URL = process.argv[2] || 'http://127.0.0.1:5176/'
const TAG = process.argv[3] || 'home'

const browser = await chromium.launch({
  executablePath: 'C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe',
})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })

const errors = []
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)) })
page.on('pageerror', (e) => errors.push('PAGEERROR ' + String(e).slice(0, 160)))

await page.goto(URL, { waitUntil: 'networkidle' })
await page.waitForTimeout(600)

const sections = await page.evaluate(() =>
  [...document.querySelectorAll('section')].map((s, i) => ({
    i,
    id: s.id || s.className,
    top: Math.round(s.getBoundingClientRect().top + window.scrollY),
    h: Math.round(s.getBoundingClientRect().height),
  })),
)

for (const s of sections) {
  await page.evaluate((y) => window.scrollTo(0, y), s.top)
  await page.waitForTimeout(250)
  const name = `${TAG}-${String(s.i).padStart(2, '0')}-${s.id.replace(/[^a-z0-9]+/gi, '-').slice(0, 24)}.png`
  await page.screenshot({ path: `${OUT}/${name}` })
}

// отдельные кадры
await page.evaluate(() => window.scrollTo(0, 0))
await page.waitForTimeout(200)
await page.screenshot({ path: `${OUT}/${TAG}-viewport.png` })

console.log(JSON.stringify({ sections, errors: errors.slice(0, 10) }, null, 1))
await browser.close()
