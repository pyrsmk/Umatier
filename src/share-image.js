import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import opentype from 'opentype.js'
import sharp from 'sharp'

const WIDTH = 1200
const HEIGHT = 630
const PADDING = 48
const ROW = 116
const GAP = 12
const TILE = 104
const INSET = (ROW - TILE) / 2
const ICON = 72

const BG = '#0f1626'
const CARD = '#172036'
const INK = '#edf1fa'
const MUTED = '#8e9ab8'
const TIERS = { SS: '#ffe45c', S: '#ffcf7a', A: '#ffb08a', B: '#ff9cc8', C: '#8fd97f', D: '#7fc0f5', E: '#b9a2ea' }

const FONT_FILE = 'node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-800-normal.woff'

let font = null

async function loadFont() {
  if (!font) {
    const file = await readFile(FONT_FILE)
    font = opentype.parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.length))
  }
  return font
}

const escape = (text) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

function mix(color, amount, base) {
  const channels = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))
  const [a, b] = [channels(color), channels(base)]
  return `rgb(${a.map((value, index) => Math.round(value * amount + b[index] * (1 - amount))).join(' ')})`
}

function fitted(text, size, minimum, width) {
  if (font.getAdvanceWidth(text, size) <= width) return { text, size }
  const smaller = Math.max(minimum, (size * width) / font.getAdvanceWidth(text, size))
  let shown = text
  while (font.getAdvanceWidth(shown, smaller) > width) shown = `${shown.slice(0, -2).trimEnd()}…`
  return { text: shown, size: smaller }
}

function line(raw, { x, y, size, minimum = size, width, fill, anchor = 'start' }) {
  const { text, size: final } = fitted(raw.toUpperCase(), size, minimum, width)
  const start = anchor === 'middle' ? x - font.getAdvanceWidth(text, final) / 2 : x
  return font.getPath(text, start, y, final).toSVG(2).replace('<path', `<path fill="${fill}"`)
}

async function portrait(data, id) {
  const png = await sharp(fileURLToPath(new URL(`umas/${id}.webp`, data))).resize(TILE, TILE, { fit: 'contain', background: '#00000000' }).png().toBuffer()
  return `data:image/png;base64,${png.toString('base64')}`
}

async function row({ rank, ids }, index, data) {
  const y = HEIGHT - PADDING - (3 - index) * ROW - (2 - index) * GAP
  const color = TIERS[rank]
  const slots = Math.floor((WIDTH - 2 * PADDING - ROW - INSET) / (TILE + INSET))
  const shown = ids.length > slots ? ids.slice(0, slots - 1) : ids
  const tiles = await Promise.all(
    shown.map(async (id, at) => {
      const x = PADDING + ROW + INSET + at * (TILE + INSET)
      return `<rect x="${x}" y="${y + INSET}" width="${TILE}" height="${TILE}" rx="10" fill="${mix(color, 0.28, CARD)}"/>
    <image x="${x}" y="${y + INSET}" width="${TILE}" height="${TILE}" href="${await portrait(data, id)}"/>`
    }),
  )
  const rest = ids.length - shown.length
  const more = rest
    ? line(`+${rest}`, { x: PADDING + ROW + INSET + shown.length * (TILE + INSET) + TILE / 2, y: y + ROW / 2 + 16, size: 44, width: TILE, fill: MUTED, anchor: 'middle' })
    : ''
  return `<rect x="${PADDING}" y="${y}" width="${WIDTH - 2 * PADDING}" height="${ROW}" rx="12" fill="${CARD}"/>
    <rect x="${PADDING}" y="${y}" width="${ROW}" height="${ROW}" rx="12" fill="${color}"/>
    ${line(rank, { x: PADDING + ROW / 2, y: y + ROW / 2 + 20, size: 58, width: ROW, fill: BG, anchor: 'middle' })}
    ${tiles.join('\n    ')}
    ${more}`
}

export async function drawCard(card, { assets, data }) {
  await loadFont()
  const icon = await readFile(new URL('icon.svg', assets))
  const rows = await Promise.all(card.rows.map((shown, index) => row(shown, index, data)))
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <title>${escape(card.title)}</title>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${BG}"/>
  ${line(card.title, { x: PADDING, y: PADDING + 64, size: 84, minimum: 56, width: WIDTH - 3 * PADDING - ICON, fill: INK })}
  ${line(card.subtitle, { x: PADDING, y: PADDING + 116, size: 34, minimum: 26, width: WIDTH - 3 * PADDING - ICON, fill: MUTED })}
  <image x="${WIDTH - PADDING - ICON}" y="${PADDING}" width="${ICON}" height="${ICON}" href="data:image/svg+xml;base64,${icon.toString('base64')}"/>
  ${rows.join('\n  ')}
</svg>`
  return sharp(Buffer.from(svg)).png().toBuffer()
}
