import { param } from './_lib/http.js'
import { isUuid, listSummary, profileOf, rankingOf } from './_lib/rankings.js'

const escape = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const plural = (count, word) => `${count.toLocaleString('en-US')} ${word}${count === 1 ? '' : 's'}`

async function describe(listId, userId) {
  if (!isUuid(listId)) return null
  const list = await listSummary(listId)
  if (!list) return null
  if (!userId) {
    return {
      title: `${list.title} · Umatier`,
      description: `${plural(list.trainers, 'trainer')} ranked this list. See the community tier list on Umatier.`,
    }
  }
  const [profile, ranking] = await Promise.all([profileOf(userId), rankingOf(listId, userId)])
  if (!profile || !ranking) return null
  const placed = Object.values(ranking.tiers).flat().length
  return {
    title: `${profile.name}’s ranking · ${list.title}`,
    description: `${profile.name} placed ${plural(placed, 'uma')} in “${list.title}”. See their tier list and the community vote on Umatier.`,
  }
}

function tags({ title, description }, url, origin) {
  return [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Umatier" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:url" content="${escape(url)}" />`,
    `<meta property="og:image" content="${origin}/og.png" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join('\n    ')
}

export default async function share(req, res) {
  const origin = `${req.headers['x-forwarded-proto'] ?? 'https'}://${req.headers.host}`
  const html = await (await fetch(`${origin}/index.html`)).text()
  const meta = await describe(param(req, 'list'), param(req, 'user')).catch((err) => {
    console.error('[share]', err)
    return null
  })
  const path = new URL(req.url, origin).searchParams
  const url = `${origin}/l/${path.get('list')}${path.get('user') ? `/u/${path.get('user')}` : ''}`
  res.statusCode = 200
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=300')
  const generic = /\s*<meta (?:name="description"|property="og:[^"]*"|name="twitter:[^"]*")[^>]*>/g
  res.end(meta ? html.replace(generic, '').replace(/<title>[^<]*<\/title>/, tags(meta, url, origin)) : html)
}
