import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

// Keep the complete master intact, including its viewBox and aspect ratio.
const pad = readFileSync('assets/pad.svg', 'utf8').trim()
// In a luminance mask the solid black controller cuts through the badge.
// The white face restores the badge colour at one pixel per stroke at 16px.
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <style>
    path:first-child { fill: black; stroke: none; }
    path:last-child { stroke-width: 4; }
  </style>
  <mask id="cutout" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">
    <rect width="64" height="64" fill="white"/>
    <svg x="4" y="12" width="56" height="40">
      ${pad}
    </svg>
  </mask>
  <circle cx="32" cy="32" r="32" fill="#d74d38" mask="url(#cutout)"/>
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
