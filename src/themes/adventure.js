import { profile } from '../content.js'

const labels = {
  town: '主城街道',
  gallery: '冒险者公会',
  lab: '魔法工坊',
  archive: '图书馆',
  hill: '启程之丘',
}
// Percentages in the street illustration, independent of viewport and scroll position.
const exits = [
  { to: 'gallery', x: 22, y: 48, w: 23, h: 43, hint: '作品展示' },
  { to: 'hill', x: 37.5, y: 56, w: 7, h: 25, hint: '出城看风景' },
  { to: 'lab', x: 57, y: 48, w: 26, h: 46, hint: '实验与工具' },
  { to: 'archive', x: 87, y: 44, w: 24, h: 45, hint: '文章与记录' },
]
const lines = {
  town: ['唔……早啊', '我在帮水果摊看店。闭着眼睛看。'],
  gallery: ['接委托吗？替我晒会儿太阳吧。', '这张地图……当枕头还挺好用。'],
  lab: ['嘘，药水还在睡觉。', '今天的研究课题是如何延长午睡。'],
  archive: ['这本书，我已经梦到第三章了。', '小声一点，书也要休息。'],
  hill: ['风吹过来的时候，就想起第一次来这里。', '再躺五分钟就进城。'],
}
const secrets = { 3: '你是不是很闲', 5: '要不你替我去冒险吧', 10: '恭喜你成功浪费了我们俩的时间' }

function mascot(scene) {
  const costume = scene === 'hill' ? 'town' : scene
  return `<button class="momo" aria-label="和摸摸说话"><img src="assets/momo/${costume}.webp" alt="" draggable="false"></button>`
}

function street(artwork) {
  const doors = exits
    .map(
      ({ to, x, y, w, h, hint }) => `
    <a href="#/${to}" aria-label="${labels[to]} · ${hint}" class="door ${to}"
      style="left:${x}%;top:${y}%;width:${w}%;height:${h}%">
      <span class="marker"></span>
      <span class="tip"><strong>${labels[to]}</strong><small>${hint}</small></span>
    </a>`,
    )
    .join('')
  return `<div class="street"><div class="panorama" style="background-image:url('${artwork}')">
    <div class="overlay">${doors}</div>
    <span class="pennant"><img src="assets/pad.svg" alt=""></span>
    <i class="glint" aria-hidden="true"></i>${mascot('town')}
  </div></div>`
}

function render({ scene, entry, brand, artwork, entries }) {
  let body
  if (scene === 'town') body = street(artwork)
  else if (scene === 'hill')
    body = `
    <div class="overlay memory">${brand}<a href="#/town">进入城镇　→</a></div>
    <a class="distant overlay" href="#/town" aria-label="远方城镇"></a>
    <a class="overlay github" href="${profile}" target="_blank" rel="noopener" aria-label="GitHub"><img src="assets/github.svg" alt=""></a>
    ${mascot(scene)}`
  else
    body = `
    <section class="board overlay ${entry ? 'reading' : ''}">
      <h1 class="sign"><span>${labels[scene]}</span></h1>
      <div class="frame"><div class="paper">${entries()}</div></div>
    </section>${mascot(scene)}`
  const style = scene === 'town' ? '' : `style="background-image:url('${artwork}')"`
  return `<div class="scene enter" ${style}>${body}<output class="bubble" hidden></output></div>`
}

let scrollFraction
function mount({ world, scene, signal, read, save }) {
  const momo = world.querySelector('.momo')
  const bubble = world.querySelector('.bubble')
  let count = 0
  let timer
  const reset = () => {
    bubble.hidden = true
    count = 0
  }
  momo.addEventListener(
    'click',
    () => {
      clearTimeout(timer)
      count++
      const options = lines[scene]
      bubble.textContent = secrets[count] || options[(count - 1) % options.length]
      bubble.hidden = false
      const rect = momo.getBoundingClientRect()
      const left = rect.left + rect.width / 2 - bubble.offsetWidth / 2
      bubble.style.left = Math.max(10, Math.min(left, innerWidth - bubble.offsetWidth - 10)) + 'px'
      bubble.style.top = Math.max(6, rect.top - bubble.offsetHeight - 10) + 'px'
      timer = setTimeout(reset, 3400)
    },
    { signal },
  )
  signal.addEventListener('abort', () => clearTimeout(timer), { once: true })
  window.addEventListener('resize', reset, { signal })

  const street = world.querySelector('.street')
  if (!street) return
  const touch = matchMedia('(hover: none)')
  const doors = [...street.querySelectorAll('.door')]
  function highlightCenter() {
    const middle = street.scrollLeft + street.clientWidth / 2
    const canPan = touch.matches && street.scrollWidth > street.clientWidth
    for (const door of doors) {
      const distance = Math.abs(door.offsetLeft - middle)
      door.classList.toggle(
        'near',
        canPan && distance < Math.min(door.offsetWidth / 2, street.clientWidth / 4),
      )
    }
  }
  const hint = document.createElement('span')
  hint.className = 'hint'
  hint.textContent = '‹　左右滑动探索　›'
  function align() {
    const range = street.scrollWidth - street.clientWidth
    street.scrollLeft =
      scrollFraction == null
        ? street.scrollWidth * 0.57 - street.clientWidth / 2
        : range * scrollFraction
    highlightCenter()
    if (range > 8 && !read('swipe')) {
      save('swipe', '1')
      street.after(hint)
      const delay = setTimeout(() => hint.remove(), 3600)
      signal.addEventListener('abort', () => clearTimeout(delay), { once: true })
    }
  }
  align()
  window.addEventListener('resize', align, { signal })
  street.addEventListener(
    'scroll',
    () => {
      const range = street.scrollWidth - street.clientWidth
      if (range > 0) scrollFraction = street.scrollLeft / range
      highlightCenter()
      reset()
    },
    { signal },
  )
  street.addEventListener('pointerdown', () => hint.remove(), { signal })
  street.addEventListener(
    'focusin',
    (e) => {
      if (e.target.matches(':focus-visible'))
        e.target.scrollIntoView({ inline: 'center', block: 'nearest' })
    },
    { signal },
  )
}

export const adventure = {
  illustrated: true,
  labels,
  render,
  mount,
  background(scene, portrait) {
    if (scene === 'hill') return portrait ? 'assets/hill-tall.webp' : 'assets/hill.webp'
    return `assets/scenes/${scene}.webp`
  },
}
