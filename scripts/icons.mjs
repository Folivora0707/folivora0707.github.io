import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

// Keep the complete master intact, including its viewBox and aspect ratio.
const pad = readFileSync('assets/pad.svg', 'utf8').trim()
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56" width="56" height="56">
  <circle cx="28" cy="28" r="28" fill="#D74D38"/>
  <svg x="4" y="4" width="48" height="48">
    ${pad}
  </svg>
</svg>
`
const png = execFileSync('inkscape', [
  '--pipe', '--export-width=384', '--export-type=png', '--export-filename=-'
], { input: icon })
const ico = execFileSync('convert', [
  'png:-', '-define', 'icon:auto-resize=48,32,16', 'ico:-'
], { input: png })
writeFileSync('assets/favicon.svg', icon)
writeFileSync('favicon.ico', ico)
