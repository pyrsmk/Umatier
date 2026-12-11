import { query } from '../api/_lib/db.js'
import { originOf } from '../api/_lib/http.js'
import { slugOf } from '../api/_lib/text.js'

const LISTS = `select l.title, max(r.updated_at) as updated
                 from lists l join rankings r on r.list_id = l.id
                group by l.id order by count(*) desc, l.created_at`

const PROFILES = `select p.name, max(r.updated_at) as updated
                    from profiles p join rankings r on r.user_id = p.user_id
                   group by p.user_id order by p.created_at`

const escape = (text) => text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])

const entry = (url, updated) =>
  `  <url><loc>${escape(encodeURI(url))}</loc>${updated ? `<lastmod>${updated.toISOString()}</lastmod>` : ''}</url>`

export default async function sitemap(req, res) {
  const origin = originOf(req)
  const [lists, profiles] = await Promise.all([query(LISTS), query(PROFILES)])
  const urls = [
    entry(`${origin}/`),
    ...lists.map((list) => entry(`${origin}/l/${slugOf(list.title)}`, list.updated)),
    ...profiles.map((profile) => entry(`${origin}/u/${profile.name.toLowerCase()}`, profile.updated)),
  ]
  res.statusCode = 200
  res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  res.setHeader('Cache-Control', 'no-cache')
  res.end(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`)
}
