import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'

const ID = 'virtual:uma-versions'
const RESOLVED = `\0${ID}`
const IMAGE_DIR = new URL('../public/umas/', import.meta.url)

const fingerprint = (file) => createHash('sha1').update(readFileSync(file)).digest('hex').slice(0, 8)

function versionsIn(dir, prefix = '') {
  const versions = {}
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) Object.assign(versions, versionsIn(new URL(`${entry.name}/`, dir), `${prefix}${entry.name}/`))
    else if (entry.name.endsWith('.webp')) versions[prefix + entry.name.slice(0, -5)] = fingerprint(new URL(entry.name, dir))
  }
  return versions
}

export function umaVersionsPlugin() {
  return {
    name: 'uma-versions',
    resolveId: (id) => (id === ID ? RESOLVED : null),
    load: (id) => (id === RESOLVED ? `export default ${JSON.stringify(versionsIn(IMAGE_DIR))}` : null),
  }
}
