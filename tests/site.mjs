import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const base = process.argv[2]
async function check(path) {
  const bytes = await readFile(path.split('?')[0])
  assert(bytes.length, path)
  if (base) {
    const url = new URL(path === 'index.html' ? '/' : path, base)
    const response = await fetch(url)
    assert(response.ok, url.href)
    assert(bytes.equals(Buffer.from(await response.arrayBuffer())), path)
  }
  return bytes
}

const html = (await check('index.html')).toString()
assert(html.includes('唯此间江湖年少　偏爱纵横天下'))
assert(html.includes('https://github.com/Folivora0707'))
assert(!html.includes('duoheliangshui.fun'))
const css = (await check('assets/adventure.css')).toString()
assert(css.includes('prefers-reduced-motion'))
let shared = Buffer.byteLength(html + css)
const backgrounds = []
const svgLink = html.match(/rel="icon" href="assets\/favicon\.svg\?v=(\d+)"/)
assert(svgLink, 'Missing versioned favicon')
const icoLink = `favicon.ico?v=${svgLink[1]}`
assert(html.includes(`rel="icon" href="${icoLink}"`))
const ico = await check(icoLink)
assert.equal(ico.readUInt16LE(2), 1)
assert.equal(ico.readUInt16LE(4), 3)
for (const [i, size] of [48, 32, 16].entries()) {
  const entry = 6 + 16 * i
  assert.equal(ico[entry], size)
  assert.equal(ico[entry + 1], size)
  assert(ico.readUInt32LE(entry + 12) + ico.readUInt32LE(entry + 8) <= ico.length)
}
shared += ico.length
const sources = new Set([...html.matchAll(/(?:src|href)="(assets\/[^"]+)"/g)].map(m => m[1]))
sources.delete('assets/adventure.css')
for (const [, file] of css.matchAll(/url\(([^)]+)\)/g)) sources.add('assets/' + file)
for (const path of sources) {
  const file = await check(path)
  if (path.endsWith('.webp')) {
    assert.equal(file.toString('ascii', 8, 12), 'WEBP')
    backgrounds.push(file.length)
  } else shared += file.length
}
assert.equal(backgrounds.length, 2)
assert(shared + Math.max(...backgrounds) < 1000000)
console.log('首屏资源上限（字节）', shared + Math.max(...backgrounds))

// Keep the town emblem identical across the site and browser chrome.
const pad = await readFile('assets/pad.svg')
const icon = await readFile('assets/favicon.svg', 'utf8')
assert.equal(createHash('sha256').update(pad).digest('hex'), '6d3a039955bfe8834bccca430106eddbe459f618d3b5810e1e19a3e5fb4e1ec4',
  '手柄母版已锁定，修改造型需要用户明确确认')
assert(html.includes('src="assets/pad.svg"'))
// At bookmark size the controller must use the full width of the square canvas.
assert.doesNotMatch(icon, /<circle\b/)
assert.equal((icon.match(/<svg\b/g) ?? []).length, 2, '避免给手柄嵌套缩小的底板')
assert(icon.includes(pad.toString().trim()),
  '请用 node scripts/icons.mjs 从手柄母版生成图标')
