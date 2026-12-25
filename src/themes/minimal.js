import { labels, sections, profile } from '../content.js'

export const minimal = {
  labels,
  render({ scene, brand, entries }) {
    const { labels } = this
    const home = scene === 'town'
    const links = sections
      .map((key) => `<a href="#/${key}">${labels[key]} <span>↗</span></a>`)
      .join('')
    return `<div class="minimal"><section>
      ${home || scene === 'hill' ? brand : ''}
      <h1>${home ? '个人创作空间' : labels[scene]}</h1>
      ${home ? `<nav>${links}</nav>` : scene === 'hill' ? '<a href="#/town">返回主城 →</a>' : entries()}
      <footer><a href="#/hill">${labels.hill}</a><a href="${profile}" target="_blank" rel="noopener">GitHub ↗</a></footer>
    </section></div>`
  },
}
