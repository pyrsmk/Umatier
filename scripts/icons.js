import { writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const PUBLIC = new URL('../public/', import.meta.url)
const FONT = "'Helvetica Neue', Arial, sans-serif"

const SHOE = 'M150 112 V272 A106 106 0 0 0 362 272 V112'
const SHOE_LENGTH = 320 + Math.PI * 106
const TIERS = ['#ffe45c', '#ffcf7a', '#ffb08a', '#ff9cc8', '#8fd97f', '#7fc0f5', '#b9a2ea']
const NAILS = [[150, 150], [150, 226], [362, 150], [362, 226]]

const icon = ({ padding = false, background = true, scale = padding ? 0.8 : 1 } = {}) => {
  const step = SHOE_LENGTH / TIERS.length
  const bands = TIERS.map((color, index) => `<path d="${SHOE}" stroke="${color}" stroke-dasharray="${step + 1} ${SHOE_LENGTH}" stroke-dashoffset="${-step * index}"/>`).join('')
  const nails = NAILS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10"/>`).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs><linearGradient id="ground" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#d8f3c6"/><stop offset="1" stop-color="#f7fbf3"/></linearGradient></defs>
  ${background ? `<rect width="512" height="512" rx="${padding ? 0 : 112}" fill="url(#ground)"/>` : ''}
  <g transform="translate(256 256) scale(${scale}) translate(-256 -274)">
    <path d="${SHOE}" fill="none" stroke="#2a5dfa" stroke-width="116"/>
    <g fill="none" stroke-width="92">${bands}</g>
    <g fill="#ffffff">${nails}</g>
  </g>
</svg>`
}

const og = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="turf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe8a8"/><stop offset="1" stop-color="#f3fbec"/></linearGradient>
    <linearGradient id="bar" x1="0" x2="1"><stop offset="0" stop-color="#2a5dfa"/><stop offset="1" stop-color="#4caeff"/></linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#turf)"/>
  <rect y="200" width="1200" height="200" fill="url(#bar)"/>
  <text x="606" y="338" text-anchor="middle" font-family="${FONT}" font-size="150" font-weight="900" font-style="italic" fill="#ff79d0">Umatier</text>
  <text x="600" y="332" text-anchor="middle" font-family="${FONT}" font-size="150" font-weight="900" font-style="italic" fill="#ffffff">Uma<tspan fill="#ffe45c">tier</tspan></text>
  <text x="600" y="490" text-anchor="middle" font-family="${FONT}" font-size="44" font-weight="700" fill="#3b3f4c">Community tier lists for Umamusume</text>
</svg>`

await writeFile(new URL('icon.svg', PUBLIC), icon())
const outputs = [
  ['favicon.png', icon({ background: false, scale: 1.5 }), 64],
  ['apple-touch-icon.png', icon({ padding: true }), 180],
  ['pwa-192.png', icon(), 192],
  ['pwa-512.png', icon(), 512],
  ['pwa-maskable-512.png', icon({ padding: true }), 512],
]
for (const [file, svg, size] of outputs) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(new URL(file, PUBLIC).pathname)
}
await sharp(Buffer.from(og)).png().toFile(new URL('og.png', PUBLIC).pathname)
console.log('Icons written to public/')
