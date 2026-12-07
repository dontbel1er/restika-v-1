// Аудит hover-правил: какие из них сработают в мобильной ширине (<=760px)
import fs from 'node:fs'
import postcss from 'postcss'

const FILE = 'C:/Users/Gditneverends/Desktop/restika-prototype/src/styles.css'
const css = fs.readFileSync(FILE, 'utf-8')
const root = postcss.parse(css, { from: FILE })

const SAFE = 'min-width: 761px'
const MOBILE = 'max-width: 760px'

const all = []
root.walkRules((rule) => {
  if (!rule.selector.includes(':hover') && !rule.selector.includes(':focus')) return
  const media = []
  let p = rule.parent
  while (p && p.type !== 'root') {
    if (p.type === 'atrule' && p.name === 'media') media.unshift('@media ' + p.params)
    p = p.parent
  }
  const cond = media.length ? media.join(' ') : '(без медиазапроса)'
  const wide = media.length > 0 && media.every((m) => m.includes(SAFE))
  const mobileBlock = media.some((m) => m.includes(MOBILE))
  // :focus у полей формы - это доступность (где печатать), а не hover-эффект
  const focusOnInput = rule.selector.includes(':focus') && /input|textarea|select/.test(rule.selector)
  const safe = (wide && !mobileBlock) || focusOnInput
  all.push({ line: rule.source.start.line, cond, sel: rule.selector, body: rule.nodes.map((n) => n.toString()).join(' ').replace(/\s+/g, ' ').trim(), safe })
})

const bad = all.filter((r) => !r.safe)
console.log('всего правил с :hover/:focus:', all.length)
console.log('безопасных (только широкий экран):', all.length - bad.length)
console.log('сработают в мобильной ширине:', bad.length)
console.log('')
for (const r of bad) {
  console.log(`строка ${r.line} | ${r.cond}`)
  console.log(`   ${r.sel.replace(/\s+/g, ' ').slice(0, 130)}`)
  console.log(`   { ${r.body.slice(0, 160)} }`)
}
