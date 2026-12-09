import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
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

const UMAS = JSON.parse(await readFile(new URL('../src/data/umas.json', import.meta.url)))
const FACES = UMAS.outfits.filter((outfit) => outfit.groups.includes('uniform')).slice(0, 16).map((outfit) => outfit.id)
const BG = '#0f1626'
const CARD = '#172036'

const mark = (x, y, size) => {
  const step = SHOE_LENGTH / TIERS.length
  const bands = TIERS.map((color, index) => `<path d="${SHOE}" stroke="${color}" stroke-dasharray="${step + 1} ${SHOE_LENGTH}" stroke-dashoffset="${-step * index}"/>`).join('')
  const nails = NAILS.map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="10"/>`).join('')
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="40 40 432 432">
    <g transform="translate(256 256) scale(1.2) translate(-256 -274)" fill="none">
      <path d="${SHOE}" stroke="#173aa8" stroke-width="116"/>
      <g stroke-width="92">${bands}</g>
      <g fill="#ffffff">${nails}</g>
    </g>
  </svg>`
}

const mix = (color, amount, base) => {
  const channels = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))
  const [a, b] = [channels(color), channels(base)]
  return `rgb(${a.map((value, index) => Math.round(value * amount + b[index] * (1 - amount))).join(' ')})`
}

const TILE = 132
const GAP = 12
const tiles = await Promise.all(
  FACES.map(async (id, index) => {
    const png = await sharp(fileURLToPath(new URL(`umas/${id}.webp`, PUBLIC))).resize(TILE, TILE, { fit: 'contain', background: '#00000000' }).png().toBuffer()
    const x = 30 + (index % 8) * (TILE + GAP)
    const y = -36 + Math.floor(index / 8) * (TILE + GAP)
    return `<rect x="${x}" y="${y}" width="${TILE}" height="${TILE}" rx="16" fill="${mix(TIERS[index % TIERS.length], 0.28, CARD)}"/>
  <image x="${x}" y="${y}" width="${TILE}" height="${TILE}" href="data:image/png;base64,${png.toString('base64')}"/>`
  }),
)

const og = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="fade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${BG}" stop-opacity="0"/><stop offset="1" stop-color="${BG}"/></linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.72" r="0.6"><stop offset="0" stop-color="#2a5dfa" stop-opacity="0.28"/><stop offset="1" stop-color="#2a5dfa" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="630" fill="${BG}"/>
  ${tiles.join('\n  ')}
  <rect y="20" width="1200" height="230" fill="url(#fade)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  ${mark(212, 300, 160)}
  <text x="396" y="436" font-family="${FONT}" font-size="160" font-weight="900" font-style="italic" letter-spacing="-3" fill="#ffffff">Umatier</text>
  <text x="600" y="552" text-anchor="middle" font-family="'Helvetica Neue'" font-stretch="condensed" font-size="46" font-weight="700" letter-spacing="2" fill="#8e9ab8">COMMUNITY TIER LISTS FOR UMAMUSUME</text>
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
