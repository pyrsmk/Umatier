const escape = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const serialize = (value) => JSON.stringify(value).replace(/</g, '\\u003c')

export const originOf = (req) => `${req.headers['x-forwarded-proto'] ?? 'https'}://${req.headers.host}`

function tags({ title, description, path }, origin) {
  const url = path && `${origin}${path}`
  return [
    `<title>${escape(title)}</title>`,
    `<meta property="og:title" content="${escape(title)}" />`,
    description && `<meta name="description" content="${escape(description)}" />`,
    description && `<meta property="og:description" content="${escape(description)}" />`,
    url && `<link rel="canonical" href="${escape(url)}" />`,
    url && `<meta property="og:url" content="${escape(url)}" />`,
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

export async function renderPage(req, res, { template, render, base }) {
  const page = await render(req.url, { base, headers: forwarded(req) })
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
      .replace('<!--head-->', () => tags(page.head, originOf(req)))
      .replace('<!--app-->', () => page.html)
      .replace('<!--sheets-->', () => page.sheets)
      .replace('<!--state-->', () => serialize(page.state)),
  )
}
