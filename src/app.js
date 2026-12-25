import { content, profile, readRoute, sections } from './content.js'
import { themes } from './themes/index.js'

const $ = (selector) => document.querySelector(selector)
const world = $('#world')
const book = $('#book')
const back = $('#back')
const menu = $('#menu')
const brand = $('#brand').innerHTML
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const portrait = matchMedia('(max-aspect-ratio: 6/5)')
const lowPower =
  navigator.hardwareConcurrency <= 4 ||
  navigator.deviceMemory <= 2 ||
  navigator.connection?.saveData
const read = (key) => {
  try {
    return localStorage.getItem('foli:' + key)
  } catch {
    return null
  }
}
function save(key, value) {
  try {
    localStorage.setItem('foli:' + key, value)
  } catch {
    /* Private browsing */
  }
}
let selected = read('theme')
if (!Object.hasOwn(themes, selected)) selected = 'adventure'
let motion = read('motion') || (lowPower ? 'quiet' : 'light')
let current
document.body.dataset.theme = selected
let sequence = 0
let lifetime
let messageTimer
let firstVisit = !read('town-seen')

function announce(message = '', delay = 2500) {
  clearTimeout(messageTimer)
  $('#message').textContent = message
  if (message && delay) messageTimer = setTimeout(() => announce(), delay)
}

function updateMotion() {
  document.body.classList.toggle('light', motion === 'light' && !reduced.matches)
  document.body.classList.toggle('transition', !lowPower && motion === 'light' && !reduced.matches)
}
updateMotion()
reduced.addEventListener('change', updateMotion)
document.addEventListener('visibilitychange', () => {
  document.body.classList.toggle('paused', document.hidden)
})

function entries(scene, entry, illustrated) {
  if (entry) {
    return `<article><a href="#/${scene}" class="up">← 返回列表</a>
      <h2>${entry.summary} · ${entry.title}</h2>
      ${entry.paragraphs.map((p) => `<p>${p}</p>`).join('')}
      <div class="links">${entry.links
        .map(
          ({ href, text }) =>
            `<a href="${href}" ${href.startsWith('https:') ? 'target="_blank" rel="noopener"' : ''}>${text} ↗</a>`,
        )
        .join('')}</div></article>`
  }
  if (!content[scene].length)
    return `<div class="empty">
    <svg viewBox="0 0 120 110" width="120" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round">
      <path fill="#41cec8" d="M27 65Q42 57 61 66T94 65A34 34 0 1 1 27 65"/>
      <path d="M48 21V38A35 35 0 1 0 72 38V21M44 12H76V21H44Z"/>
      <g fill="currentColor" stroke="none"><circle cx="52" cy="81" r="3"/><circle cx="64" cy="55" r="3"/><path d="M21 20l2 8 7 2-7 2-2 8-2-8-7-2 7-2zm76 10 3 10 8 3-8 3-3 10-3-10-8-3 8-3z"/></g>
    </svg><p>魔法实验正在筹备中</p></div>`

  const cards = content[scene]
    .map((item) => {
      const href = `#/${scene}/${item.id}`
      if (illustrated && scene === 'gallery')
        return `<a class="project" href="${href}">
      <img src="${item.cover}" alt=""><strong>${item.title}</strong>
      <span>${item.summary}</span><b>查看作品　→</b></a>`
      return `<a class="row" href="${href}"><span>${item.summary}</span> ${item.title}<i>›</i></a>`
    })
    .join('')
  if (scene === 'archive') return `<div class="log"><h2>开发日志</h2>${cards}</div>`
  return cards
}

function setHidden(hidden) {
  document.body.classList.toggle('clean', hidden)
  $('#restore').hidden = !hidden
  $('#controls').hidden = hidden
  world.inert = hidden
  if (hidden) {
    $('#restore').focus({ preventScroll: true })
    announce('轻触画面或按 Esc 恢复界面', 1600)
  } else announce()
}
$('#restore').onclick = () => setHidden(false)
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !$('#restore').hidden) setHidden(false)
})

// Prepare only the destination scene. Never replace the active scene on stale loads.
async function render(id = selected) {
  const token = ++sequence
  const theme = themes[id]
  const { scene, entry } = readRoute(location.hash)
  const artwork = theme.background?.(scene, portrait.matches)
  announce()
  const loading = setTimeout(() => {
    if (token === sequence) announce(`正在载入${theme.labels[scene]}`, 0)
  }, 400)
  if (artwork) {
    const picture = new Image()
    picture.fetchPriority = 'high'
    picture.src = artwork
    try {
      await picture.decode()
    } catch {
      clearTimeout(loading)
      if (token !== sequence) return
      if (!current || id === selected) {
        await render('night')
        if (sequence !== token + 1) return
        announce('场景图片加载失败，已临时切换到极夜')
      } else announce('主题加载失败，已保留原主题')
      return
    }
  }
  clearTimeout(loading)
  if (token !== sequence) return
  const illustrated = theme.illustrated === true
  const panel = theme.render({
    scene,
    entry,
    artwork,
    brand,
    entries: () => entries(scene, entry, illustrated),
  })
  lifetime?.abort()
  lifetime = new AbortController()
  if (book.open && id !== selected) book.close()
  setHidden(false)
  current = { scene, entry }
  selected = id
  document.body.dataset.theme = id
  document.body.dataset.scene = scene
  $('meta[name=theme-color]').content = id === 'dawn' ? '#fbf6ea' : '#14243c'
  const title = entry?.title || theme.labels[scene]
  document.title = title === 'Foli' ? 'Foli · 个人创作空间' : `${title} · Foli`
  world.setAttribute('aria-label', title)
  world.innerHTML = panel
  window.scrollTo(0, 0)
  if (!book.open) world.focus({ preventScroll: true })
  back.hidden = scene === 'town'
  back.href = entry ? '#/' + scene : '#/town'
  back.title = entry ? '返回列表' : '返回主城'
  back.setAttribute('aria-label', back.title)
  menu.setAttribute('aria-label', illustrated ? '打开冒险手册' : '打开快捷菜单')
  theme.mount?.({ world, scene, signal: lifetime.signal, read, save })
  if (illustrated && firstVisit && scene === 'town') {
    firstVisit = false
    save('town-seen', '1')
    if (document.body.classList.contains('transition')) {
      const intro = document.createElement('div')
      intro.className = 'intro'
      intro.setAttribute('aria-hidden', 'true')
      intro.innerHTML = brand
      intro.onanimationend = () => intro.remove()
      world.append(intro)
    }
  }
}

const glyphs = {
  gallery: 'M4 3l3 1 13 15-1 1L4 7zM14 18l4-4M20 3l-3 1-4 5m-3 5-6 5 1 1 6-5m-5-1 4 4m5-7 5-4V3',
  lab: 'M9 3h6m-5 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
  archive: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  hill: 'M1 20l8-14 5 8 3-5 6 11zM6 11l3 1 2-2',
  themes: 'M12 2l10 6-10 6L2 8zM2 13l10 6 10-6M2 17l10 6 10-6',
  settings: 'M3 7h6m4 0h8M3 17h10m4 0h4M9 5h4v4H9zm4 10h4v4h-4z',
  hide: 'M3 3l18 18M10 6q6-2 12 6l-3 3M6 7l-4 5q6 9 14 5M9 10a3 3 0 0 0 4 5',
}
function icon(name) {
  return `<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[name]}"/></svg>`
}
function showBook(page = 'menu') {
  const theme = themes[selected]
  const home = page === 'menu'
  let heading = theme.illustrated ? '冒险手册' : '快捷菜单'
  let body
  if (page === 'themes') {
    heading = '主题画廊'
    body = Object.entries(themes)
      .map(
        ([id, t]) =>
          `<button class="choice" data-theme-id="${id}" aria-pressed="${selected === id}">
        <span class="swatch ${id}"></span><span><b>${t.name}</b><small>${t.description} · ${t.cost}</small></span>
        ${id === selected ? '✓' : '›'}</button>`,
      )
      .join('')
  } else if (page === 'settings') {
    heading = '环境设置'
    body =
      `<h3>场景动效</h3>` +
      [
        ['quiet', '静谧', '仅保留基础交互'],
        ['light', '轻盈', '局部微光与轻量过渡'],
      ]
        .map(
          ([id, name, hint]) =>
            `<button class="choice" data-motion="${id}" aria-pressed="${id === motion}">
        <span><b>${name}</b><small>${hint}</small></span>${id === motion ? '✓' : ''}</button>`,
        )
        .join('') +
      (reduced.matches ? '<p>系统已开启减少动态效果，当前暂停动效</p>' : '')
  } else {
    body =
      [...sections, 'hill']
        .map((key) => `<a href="#/${key}">${icon(key)}${theme.labels[key]}</a>`)
        .join('') +
      `<hr><button data-page="themes">${icon('themes')}切换主题</button>
      <button data-page="settings">${icon('settings')}环境设置</button>
      ${current && theme.illustrated ? `<button data-page="hide">${icon('hide')}隐藏界面</button>` : ''}
      <hr><a href="${profile}" target="_blank" rel="noopener"><img src="assets/github.svg" width="20" alt="">GitHub ↗</a>`
  }
  book.innerHTML = `<header>${home ? '' : '<button data-page="menu" aria-label="返回菜单">←</button>'}
    <h2 id="heading">${heading}</h2><button data-page="close" aria-label="关闭">×</button></header>
    <nav>${body}</nav><footer>Foli　·　v0.1.0</footer>`
  book.dataset.page = page
  if (!book.open) book.showModal()
  else book.querySelector('button').focus()
}
menu.onclick = () => showBook()
book.addEventListener('click', async (e) => {
  const target = e.target.closest('a,button')
  if (!target) {
    if (e.target === book) {
      const r = book.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        book.close()
    }
    return
  }
  const { page, themeId, motion: mode } = target.dataset
  if (page && !['hide', 'close'].includes(page)) return showBook(page)
  if (mode) {
    motion = mode
    save('motion', motion)
    updateMotion()
    showBook('settings')
    book.querySelector('[aria-pressed=true]').focus()
    return
  }
  book.close()
  if (page === 'hide') setHidden(true)
  if (themeId) {
    // Selecting the current theme also cancels an in-flight switch.
    const route = readRoute(location.hash)
    if (
      themeId !== selected ||
      !current ||
      current.scene !== route.scene ||
      current.entry !== route.entry
    )
      await render(themeId)
    else {
      sequence++
      announce()
    }
    if (selected === themeId) save('theme', selected)
  }
})
window.addEventListener('hashchange', () => {
  book.close()
  render()
})
portrait.addEventListener('change', () => {
  if (readRoute(location.hash).scene === 'hill' && selected === 'adventure') render()
})
render()
