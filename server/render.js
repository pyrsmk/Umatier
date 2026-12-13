import { catalog } from './catalog.js'

const escape = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const serialize = (value) => JSON.stringify(value).replace(/</g, '\\u003c')

export const originOf = (req) => `${req.headers['x-forwarded-proto'] ?? 'https'}://${req.headers.host}`

const DEFAULT_IMAGE = { path: '/og.png?v=2', alt: 'Umatier, community tier lists for Umamusume' }

function tags({ title, description, path, image = DEFAULT_IMAGE, data = [] }, origin) {
  const url = path && `${origin}${path}`
  return [
    `<title>${escape(title)}</title>`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:image" content="${escape(`${origin}${image.path}`)}" />`,
    `<meta property="og:image:alt" content="${escape(image.alt)}" />`,
    description && `<meta name="description" content="${escape(description)}" />`,
    description && `<meta property="og:description" content="${escape(description)}" />`,
    url && `<link rel="canonical" href="${escape(url)}" />`,
    url && `<meta property="og:url" content="${escape(url)}" />`,
    ...data.map((item) => `<script type="application/ld+json">${serialize(item)}</script>`),
  ]
    .filter(Boolean)
    .join('\n    ')
}

function forwarded(req) {
  const headers = {
    cookie: req.headers.cookie,
    'user-agent': req.headers['user-agent'],
    'x-forwarded-for': req.headers['x-forwarded-for'] ?? req.socket.remoteAddress,
  }
  return Object.fromEntries(Object.entries(headers).filter(([, value]) => value))
}

export async function renderImage(req, res, { image, base, folders }) {
  const png = await image(new URL(req.url, 'http://localhost').pathname, { base, folders, catalog: await catalog() })
  if (!png) {
    res.statusCode = 404
    return res.end()
  }
  res.setHeader('Content-Type', 'image/png')
  res.setHeader('Cache-Control', 'public, max-age=86400')
  res.end(png)
}

export async function renderPage(req, res, { template, render, base }) {
  const origin = originOf(req)
  const page = await render(req.url, { base, origin, headers: forwarded(req), catalog: await catalog() })
  for (const cookie of page.cookies) res.appendHeader('Set-Cookie', cookie)
  res.statusCode = page.status
  res.setHeader('Cache-Control', 'private, no-cache')
  if (page.location) {
    res.setHeader('Location', page.location)
    return res.end()
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.end(
    template
      .replace('<!--head-->', () => `${tags(page.head, origin)}\n    <link rel="preload" href="/catalog.json?v=${page.state.catalog}" as="fetch" crossorigin />`)
      .replace('<!--app-->', () => page.html)
      .replace('<!--sheets-->', () => page.sheets)
      .replace('<!--state-->', () => serialize(page.state)),
  )
}
