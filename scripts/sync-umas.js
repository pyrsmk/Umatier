import { createHash } from 'node:crypto'
import { access, mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import { spread } from '../shared/spread.js'

const JP_LIST = 'https://umamusume.jp/character/'
const JP_DETAIL = 'https://umamusume.jp/character/'
const GLOBAL_LIST = 'https://en-portal.g.kuroco.app/rcms-api/4/characters'
const GAMETORA_DATA = 'https://gametora.com/data'
const GAMETORA_MEDIA = 'https://media.gametora.com/umamusume/characters'

const DATA_DIR = new URL('../data/', import.meta.url)
const IMAGE_DIR = new URL('umas/', DATA_DIR)
const FACE_DIR = new URL('faces/', IMAGE_DIR)
const IMAGE_SIZE = 256
const FACE_SIZE = 128
const FACE_GROUPS = ['uniform', 'racing', 'alt']
const CROP_MIN_PIXELS = 3
const DATA_FILE = new URL('umas.json', DATA_DIR)
const MIN_KEPT = 0.9
const FORCE = process.argv.includes('--force')

const BASE_GROUPS = [
  { id: 'uniform', label: 'Uniform' },
  { id: 'racing', label: 'Racing' },
  { id: 'casual', label: 'Casual' },
  { id: 'alt', label: 'Alt' },
]
const THEME_MIN_OUTFITS = 5
const THEME_LABELS = { new_year: 'New Year', fall_festival: 'Fall Festival' }

const normalize = (text) => text.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '')
const reversed = (text) => text.split(/\s+/).reverse().join(' ')
const labelOf = (theme) => THEME_LABELS[theme] ?? theme.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

async function fetchText(url) {
  const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } })
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`)
  return response.text()
}

async function fetchJson(url) {
  return JSON.parse(await fetchText(url))
}

async function gametora(file) {
  const manifest = await fetchJson(`${GAMETORA_DATA}/manifests/umamusume.json`)
  return fetchJson(`${GAMETORA_DATA}/umamusume/${file}.${manifest[file]}.json`)
}

function parseJpList(html) {
  const others = html.indexOf('ttl_other')
  const entry = /<a href="\/character\/([a-z0-9-]+)"[\s\S]*?<img src="([^"]+)"[^>]*alt="([^"]*)"[\s\S]*?<p class="font-weight-bold"[^>]*>([^<]+)<\/p>/g
  const seen = new Set()
  const characters = []
  for (const match of html.matchAll(entry)) {
    const [, slug, image, japanese, name] = match
    if (seen.has(slug)) continue
    seen.add(slug)
    characters.push({ slug, name: name.trim(), japanese, listImage: image, other: match.index > others })
  }
  return characters
}

async function jpDetailImage(slug, label) {
  const html = await fetchText(`${JP_DETAIL}${slug}`)
  const found = html.match(new RegExp(`<img src="([^"]+)"[^>]*alt="[^"]*${label}"`))
  return found?.[1] ?? null
}

async function exists(url) {
  try {
    await access(url)
    return true
  } catch {
    return false
  }
}

async function saveImage(source, id, face) {
  const target = new URL(`${id}.webp`, IMAGE_DIR)
  const faceTarget = new URL(`${id}.webp`, FACE_DIR)
  if (!FORCE && (await exists(target)) && (!face || (await exists(faceTarget)))) return true
  const response = await fetch(source.url, { headers: { 'User-Agent': 'Mozilla/5.0' } })
  if (!response.ok) return false
  const buffer = Buffer.from(await response.arrayBuffer())
  await sharp(buffer)
    .resize(IMAGE_SIZE, IMAGE_SIZE, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 82 })
    .toFile(target.pathname)
  if (!face) return true
  const image = sharp(buffer)
  const { width, height } = await image.metadata()
  const box = source.official
    ? { left: 0, top: 0, width, height: Math.min(width, height) }
    : { left: Math.round(width * 0.2), top: 0, width: Math.round(width * 0.6), height: Math.round(height * 0.6) }
  await image.extract(box).resize(FACE_SIZE, FACE_SIZE, { fit: 'cover', position: 'top' }).webp({ quality: 82 }).toFile(faceTarget.pathname)
  return true
}

async function cropOf(id) {
  const { data, info } = await sharp(new URL(`${id}.webp`, IMAGE_DIR).pathname).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const touches = (x) => {
    let opaque = 0
    for (let y = 0; y < info.height; y++) if (data[(y * info.width + x) * 4 + 3] > 128) opaque++
    return opaque >= CROP_MIN_PIXELS
  }
  const left = touches(0)
  const right = touches(info.width - 1)
  return left && right ? 'both' : left ? 'left' : right ? 'right' : 'none'
}

function preferGlobal(members) {
  const global = members.filter((o) => o.global)
  return global.length >= 3 ? global : members
}

async function previousCount() {
  try {
    return JSON.parse(await readFile(DATA_FILE)).outfits.length
  } catch {
    return 0
  }
}

const fingerprint = async (file) => createHash('sha1').update(await readFile(file)).digest('hex').slice(0, 8)

async function inBatches(items, size, work) {
  const results = []
  for (let i = 0; i < items.length; i += size) {
    results.push(...(await Promise.all(items.slice(i, i + size).map(work))))
  }
  return results
}

const [jpHtml, globalList, gtCharacters, gtCards, gtMedia] = await Promise.all([
  fetchText(JP_LIST),
  fetchJson(GLOBAL_LIST),
  gametora('characters'),
  gametora('character-cards'),
  gametora('character_media'),
])

const official = parseJpList(jpHtml)
const globalKeys = new Set()
for (const character of [...globalList.umamusume, ...globalList.other]) {
  globalKeys.add(character.slug)
  globalKeys.add(normalize(character.subject))
  globalKeys.add(normalize(reversed(character.subject)))
}
const gtByName = new Map()
for (const character of gtCharacters) {
  gtByName.set(character.name_ja, character)
  gtByName.set(normalize(character.name_en), character)
  gtByName.set(normalize(reversed(character.name_en)), character)
}
const mediaByChar = new Map(gtMedia.map((m) => [m.char_id, m]))
const cardsByChar = Map.groupBy(gtCards, (card) => card.char_id)
const themeCounts = Map.groupBy(gtCards.filter((card) => card.version), (card) => card.version)
const themes = [...themeCounts].filter(([, cards]) => cards.length >= THEME_MIN_OUTFITS).sort((a, b) => b[1].length - a[1].length).map(([theme]) => theme)

const characters = []
const outfits = []
const images = []
const unmatched = []
const missing = []

for (const entry of official) {
  const gt = gtByName.get(entry.japanese) ?? gtByName.get(normalize(entry.name)) ?? gtByName.get(normalize(reversed(entry.name)))
  const id = gt ? String(gt.char_id) : entry.slug
  const global = globalKeys.has(entry.slug) || globalKeys.has(normalize(entry.name))
  const portraits = mediaByChar.get(gt?.char_id)?.portraits ?? []
  const profile = (dress) => ({ url: `${GAMETORA_MEDIA}/portrait/profile/${id}_${String(dress).padStart(6, '0')}.png` })
  const trainee = (card) => ({ url: `${GAMETORA_MEDIA}/portrait/trainee/512/${card}.png` })
  if (!gt) unmatched.push(entry.name)
  characters.push({ id, name: entry.name, other: entry.other, global })

  const add = (outfit, sources) => {
    outfits.push(outfit)
    images.push({ id: outfit.id, sources, face: entry.other || FACE_GROUPS.some((group) => outfit.groups.includes(group)) })
  }

  if (entry.other) {
    const own = portraits.at(-1)
    add({ id: `${id}-other`, char: id, groups: [], global }, [own && profile(own), { url: entry.listImage, official: true }])
    continue
  }

  const uniform = portraits.find((p) => p === 2) ?? portraits.find((p) => p === 5)
  add({ id: `${id}-uniform`, char: id, groups: ['uniform'], global }, [
    uniform && profile(uniform),
    { url: entry.listImage, official: true },
  ])

  const cards = cardsByChar.get(gt?.char_id) ?? []
  const original = cards.find((card) => !card.version)
  const racingPortrait = portraits.find((p) => p === Number(id) * 100 + 1)
  add({ id: `${id}-racing`, char: id, groups: ['racing'], global }, [
    original && trainee(original.card_id),
    racingPortrait && profile(racingPortrait),
    { detail: entry.slug, label: '勝負服' },
  ])

  const casual = portraits.find((p) => p >= 900000)
  if (casual) add({ id: `${id}-casual`, char: id, groups: ['casual'], global }, [profile(casual)])

  for (const card of cards.filter((c) => c.version)) {
    const groups = themes.includes(card.version) ? ['alt', card.version] : ['alt']
    add({ id: String(card.card_id), char: id, groups, global: global && Boolean(card.release_en), title: card.title }, [trainee(card.card_id)])
  }
}

await mkdir(FACE_DIR, { recursive: true })
const saved = await inBatches(images, 6, async ({ id, sources, face }) => {
  for (const source of sources.filter(Boolean)) {
    const resolved = source.detail ? { url: await jpDetailImage(source.detail, source.label), official: true } : source
    if (resolved.url && (await saveImage(resolved, id, face))) return id
  }
  missing.push(id)
  return null
})

const kept = outfits.filter((outfit) => saved.includes(outfit.id))
const before = await previousCount()
if (kept.length < before * MIN_KEPT) {
  throw new Error(`Only ${kept.length} outfits found, against ${before} before: the sources look broken, the catalog is left as it was.`)
}
const keptIds = new Set(kept.map((o) => o.id))
await inBatches(kept, 12, async (outfit) => (outfit.crop = await cropOf(outfit.id)))
for (const dir of [IMAGE_DIR, FACE_DIR]) {
  for (const file of await readdir(dir, { withFileTypes: true })) {
    if (file.isFile() && !keptIds.has(file.name.replace(/\.webp$/, ''))) await rm(new URL(file.name, dir))
  }
}

const groups = [...BASE_GROUPS, ...themes.map((theme) => ({ id: theme, label: labelOf(theme) }))].map((group) => {
  const members = kept.filter((o) => o.groups.includes(group.id))
  const samples = group.id === 'uniform' ? preferGlobal(members).slice(0, 3) : spread(preferGlobal(members)).filter(Boolean)
  return { ...group, samples: samples.map((o) => o.id) }
})
const others = preferGlobal(kept.filter((o) => o.id.endsWith('-other') && o.crop === 'none')).slice(0, 3).map((o) => o.id)

const versions = {}
for (const dir of [IMAGE_DIR, FACE_DIR]) {
  const prefix = dir === FACE_DIR ? 'faces/' : ''
  for (const file of await readdir(dir, { withFileTypes: true })) {
    if (file.isFile()) versions[prefix + file.name.replace(/\.webp$/, '')] = await fingerprint(new URL(file.name, dir))
  }
}

const temporary = new URL('umas.json.tmp', DATA_DIR)
await writeFile(temporary, `${JSON.stringify({ groups, others, characters, outfits: kept, versions })}\n`)
await rename(temporary, DATA_FILE)

const count = (list, test) => list.filter(test).length
console.log(`Characters: ${characters.length} (${count(characters, (c) => !c.other)} umas, ${count(characters, (c) => c.other)} others, ${count(characters, (c) => c.global)} on Global)`)
console.log(`Outfits: ${kept.length} (${count(kept, (o) => o.global)} on Global)`)
console.log(`Crops: ${['none', 'left', 'right', 'both'].map((crop) => `${crop} ${count(kept, (o) => o.crop === crop)}`).join(', ')}`)
console.log(`Groups: ${groups.map((g) => `${g.label} ${count(kept, (o) => o.groups.includes(g.id))}`).join(', ')}`)
if (unmatched.length) console.log(`Not on GameTora, official visuals only: ${unmatched.join(', ')}`)
if (missing.length) console.log(`No visual found, left out: ${missing.join(', ')}`)
