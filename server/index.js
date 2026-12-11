import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import share from '../api/share.js'
import { match, routesIn } from './router.js'
import sitemap from './sitemap.js'

const API = new URL('../api/', import.meta.url)
const INDEX = new URL('../dist/index.html', import.meta.url)
const PAGES = [
  { segments: [{ literal: 'l' }, { param: 'list' }, { literal: 'u' }, { param: 'user' }], handle: share },
  { segments: [{ literal: 'l' }, { param: 'list' }], handle: share },
  { segments: [{ literal: 'l' }, { param: 'list' }, { literal: 'trainers' }], handle: share },
  { segments: [{ literal: 'l' }, { param: 'list' }, { literal: 'edit' }], handle: share },
  { segments: [{ literal: 'u' }, { param: 'user' }], handle: share },
  { segments: [{ literal: 'sitemap.xml' }], handle: sitemap },
]

const routes = routesIn(fileURLToPath(API))
const handlers = new Map()

async function handlerOf(file) {
  if (!handlers.has(file)) handlers.set(file, (await import(new URL(file, API))).default)
  return handlers.get(file)
}

async function missingPage(res) {
  res.statusCode = 404
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'no-cache')
  res.end(await readFile(INDEX))
}

function notFound(res, pathname) {
  res.statusCode = 404
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify({ code: 'not_found', error: `No route for ${pathname}` }))
}

async function serve(req, res) {
  const url = new URL(req.url, 'http://localhost')
  const query = Object.fromEntries(url.searchParams)

  if (url.pathname.startsWith('/api/')) {
    const found = match(routes, url.pathname.slice(4))
    if (!found) return notFound(res, url.pathname)
    req.query = { ...query, ...found.params }
    return (await handlerOf(found.route.file))(req, res)
  }

  const page = match(PAGES, url.pathname)
  if (!page) return missingPage(res)
  req.query = { ...query, ...page.params }
  return page.route.handle(req, res)
}

const server = createServer((req, res) =>
  serve(req, res).catch((err) => {
    console.error(`[${req.method} ${req.url}]`, err)
    if (res.headersSent) return res.destroy()
    res.statusCode = 500
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(JSON.stringify({ code: 'server_error', error: err.message }))
  }),
)

server.listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? '127.0.0.1', () => {
  const { address, port } = server.address()
  console.log(`Umatier API on http://${address}:${port}`)
})
