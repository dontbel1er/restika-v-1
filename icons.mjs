import { chromium } from 'playwright'
import { readFileSync, mkdirSync } from 'fs'

const EXE = 'C:/Users/Gditneverends/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe'
const DIR = 'C:/Users/Gditneverends/Desktop/restika-prototype/public/icons'
mkdirSync(DIR, { recursive: true })

const browser = await chromium.launch({ executablePath: EXE })

async function render(svgFile, out, size, transparent = false) {
  const svg = readFileSync(`${DIR}/${svgFile}`, 'utf-8')
  const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 })
  await page.setContent(
    `<html><body style="margin:0;background:${transparent ? 'transparent' : '#fff'}">${svg}</body></html>`,
  )
  await page.screenshot({ path: `${DIR}/${out}`, omitBackground: transparent })
  await page.close()
  console.log('✓', out, `${size}x${size}`)
}

await render('icon.svg', 'icon-192.png', 192)
await render('icon.svg', 'icon-512.png', 512)
await render('icon.svg', 'apple-touch-icon.png', 180)
await render('icon-maskable.svg', 'icon-maskable-512.png', 512)

await browser.close()
