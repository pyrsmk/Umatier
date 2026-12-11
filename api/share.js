import { readFile } from 'node:fs/promises'
import { originOf, param } from './_lib/http.js'
import { listByRef, profileByRef, profileRankings, rankingOf } from './_lib/rankings.js'
import { slugOf } from './_lib/text.js'

const INDEX = new URL('../dist/index.html', import.meta.url)

const escape = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const plural = (count, word) => `${count.toLocaleString('en-US')} ${word}${count === 1 ? '' : 's'}`

async function describeProfile(userRef) {
  const profile = await profileByRef(userRef)
  if (!profile) return null
  const rankings = await profileRankings(profile.id)
  return {
    title: `${profile.name} · Umatier`,
    description: `${profile.name} ranked ${plural(rankings.length, 'list')} on Umatier. See their Umamusume tier lists.`,
    path: `/u/${profile.name.toLowerCase()}`,
  }
}

async function describe(listRef, userRef) {
  if (!listRef) return describeProfile(userRef)
  const list = await listByRef(listRef)
  if (!list) return null
  const community = {
    title: `${list.title} · Umatier`,
    description: `${plural(list.trainers, 'trainer')} ranked this list. See the community tier list on Umatier.`,
    path: `/l/${slugOf(list.title)}`,
  }
  if (!userRef) return community
  const profile = await profileByRef(userRef)
  if (!profile) return null
  const ranking = await rankingOf(list.id, profile.id)
  if (!ranking) return community
  const placed = Object.values(ranking.tiers).flat().length
  return {
    title: `${profile.name}’s ranking · ${list.title}`,
    description: `${profile.name} placed ${plural(placed, 'uma')} in “${list.title}”. See their tier list and the community vote on Umatier.`,
    path: `/l/${slugOf(list.title)}/u/${profile.name.toLowerCase()}`,
  }
}

function tags({ title, description, path }, origin) {
  const url = `${origin}${path}`
  return [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    `<link rel="canonical" href="${escape(url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Umatier" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:url" content="${escape(url)}" />`,
    `<meta property="og:image" content="${origin}/og.png?v=2" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="Umatier, community tier lists for Umamusume" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join('\n    ')
}

export default async function share(req, res) {
  const origin = originOf(req)
  const html = await readFile(INDEX, 'utf8')
  const meta = await describe(param(req, 'list'), param(req, 'user')).catch((err) => {
    console.error('[share]', err)
    return undefined
  })
  res.statusCode = meta === null ? 404 : 200
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'no-cache')
  const generic = /\s*<(?:meta (?:name="description"|property="og:[^"]*"|name="twitter:[^"]*")|link rel="canonical")[^>]*>/g
  res.end(meta ? html.replace(generic, '').replace(/<title>[^<]*<\/title>/, tags(meta, origin)) : html)
}
