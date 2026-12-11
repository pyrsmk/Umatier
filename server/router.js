import { readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

function collect(dir, base = dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (entry.startsWith('_')) continue
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) collect(full, base, out)
    else if (entry.endsWith('.js')) out.push(relative(base, full))
  }
  return out
}

function toRoute(file) {
  const parts = file.replace(/\.js$/, '').split('/')
  if (parts.at(-1) === 'index') parts.pop()
  return {
    file,
    segments: parts.map((part) => {
      const dynamic = part.match(/^\[(.+)]$/)
      return dynamic ? { param: dynamic[1] } : { literal: part }
    }),
  }
}

export function routesIn(dir) {
  return collect(dir).map(toRoute)
}

export function match(routes, pathname) {
  const parts = pathname.split('/').filter(Boolean)
  for (const route of routes) {
    if (route.segments.length !== parts.length) continue
    const params = {}
    const ok = route.segments.every((segment, i) =>
      segment.literal !== undefined
        ? segment.literal === parts[i]
        : ((params[segment.param] = decodeURIComponent(parts[i])), true),
    )
    if (ok) return { route, params }
  }
  return null
}
