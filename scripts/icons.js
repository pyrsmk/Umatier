import { writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const PUBLIC = new URL('../public/', import.meta.url)
const FONT = "'Helvetica Neue', Arial, sans-serif"

const icon = (padding) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs><linearGradient id="bar" x1="0" x2="1"><stop offset="0" stop-color="#2a5dfa"/><stop offset="1" stop-color="#4caeff"/></linearGradient></defs>
  <rect width="512" height="512" rx="${padding ? 0 : 112}" fill="url(#bar)"/>
  <text x="262" y="${padding ? 346 : 360}" text-anchor="middle" font-family="${FONT}" font-size="${padding ? 260 : 330}" font-weight="900" font-style="italic" fill="#ff79d0">U</text>
  <text x="250" y="${padding ? 334 : 346}" text-anchor="middle" font-family="${FONT}" font-size="${padding ? 260 : 330}" font-weight="900" font-style="italic" fill="#ffffff">U</text>
</svg>`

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

await writeFile(new URL('icon.svg', PUBLIC), icon(false))
const outputs = [
  ['favicon.png', icon(false), 64],
  ['apple-touch-icon.png', icon(true), 180],
  ['pwa-192.png', icon(false), 192],
  ['pwa-512.png', icon(false), 512],
  ['pwa-maskable-512.png', icon(true), 512],
]
for (const [file, svg, size] of outputs) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(new URL(file, PUBLIC).pathname)
}
await sharp(Buffer.from(og)).png().toFile(new URL('og.png', PUBLIC).pathname)
console.log('Icons written to public/')
