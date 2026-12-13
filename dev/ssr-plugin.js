import { readFile } from 'node:fs/promises'
import { DATA, serveCatalog } from '../server/catalog.js'
import { renderImage, renderPage } from '../server/render.js'

const FOLDERS = { assets: new URL('../public/', import.meta.url), data: DATA }

async function serveImage(req, res) {
  const path = new URL(req.url, 'http://localhost').pathname.slice(1)
  res.setHeader('Content-Type', 'image/webp')
  res.end(await readFile(new URL(path, DATA)))
}

export function ssrPlugin() {
  return {
    name: 'umatier-ssr',
    configureServer(server) {
      return () =>
        server.middlewares.use(async (req, res, next) => {
          if (req.method !== 'GET') return next()
          const base = `http://${req.headers.host}`
          try {
            if (req.url.startsWith('/umas/')) return await serveImage(req, res)
            if (req.url.startsWith('/catalog.json')) return await serveCatalog(req, res)
            const { image, render } = await server.ssrLoadModule('/src/entry-server.js')
            if (req.url.startsWith('/og/')) return await renderImage(req, res, { image, base, folders: FOLDERS })
            const template = await server.transformIndexHtml(req.url, await readFile('index.html', 'utf8'))
            await renderPage(req, res, { template, render, base })
          } catch (err) {
            server.ssrFixStacktrace(err)
            next(err)
          }
        })
    },
  }
}
