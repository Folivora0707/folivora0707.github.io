import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const base = process.argv[2]
async function check(path) {
  const bytes = await readFile(path)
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
assert(html.includes('rel="icon" href="assets/favicon.svg"'))
shared += (await check("favicon.ico")).length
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
