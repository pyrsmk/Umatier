import { createHash } from 'node:crypto'
import { readFile, stat } from 'node:fs/promises'

export const DATA = new URL('../data/', import.meta.url)

const FILE = new URL('umas.json', DATA)

let cached = null

export async function catalog() {
  const { mtimeMs } = await stat(FILE)
  if (cached?.mtime !== mtimeMs) {
    const json = await readFile(FILE)
    cached = { mtime: mtimeMs, json, data: JSON.parse(json), version: createHash('sha1').update(json).digest('hex').slice(0, 8) }
  }
  return cached
}

export async function serveCatalog(req, res) {
  const { json } = await catalog()
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
  res.end(json)
}
