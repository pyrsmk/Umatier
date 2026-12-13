import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { image, render } from '../dist/server/entry-server.js'
import { DATA, serveCatalog } from './catalog.js'
import { renderImage, renderPage } from './render.js'
import { match, routesIn } from './router.js'
import sitemap from './sitemap.js'

const API = new URL('../api/', import.meta.url)
const FOLDERS = { assets: new URL('../dist/', import.meta.url), data: DATA }
const template = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8')

const routes = routesIn(fileURLToPath(API))
const handlers = new Map()
let base = null

async function handlerOf(file) {
  if (!handlers.has(file)) handlers.set(file, (await import(new URL(file, API))).default)
  return handlers.get(file)
}

function notFound(res, pathname) {
  res.statusCode = 404
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify({ code: 'not_found', error: `No route for ${pathname}` }))
}

async function serve(req, res) {
  const url = new URL(req.url, 'http://localhost')

  if (url.pathname.startsWith('/api/')) {
    const found = match(routes, url.pathname.slice(4))
    if (!found) return notFound(res, url.pathname)
    req.query = { ...Object.fromEntries(url.searchParams), ...found.params }
    return (await handlerOf(found.route.file))(req, res)
  }

  if (url.pathname === '/sitemap.xml') return sitemap(req, res)
  if (url.pathname === '/catalog.json') return serveCatalog(req, res)
  if (url.pathname.startsWith('/og/')) return renderImage(req, res, { image, base, folders: FOLDERS })
  return renderPage(req, res, { template, render, base })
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
  base = `http://127.0.0.1:${port}`
  console.log(`Umatier on http://${address}:${port}`)
})
