import { readFile } from 'node:fs/promises'
import { renderPage } from '../server/render.js'

export function ssrPlugin() {
  return {
    name: 'umatier-ssr',
    configureServer(server) {
      return () =>
        server.middlewares.use(async (req, res, next) => {
          if (req.method !== 'GET') return next()
          try {
            const template = await server.transformIndexHtml(req.url, await readFile('index.html', 'utf8'))
            const { render } = await server.ssrLoadModule('/src/entry-server.js')
            await renderPage(req, res, { template, render, base: `http://${req.headers.host}` })
          } catch (err) {
            server.ssrFixStacktrace(err)
            next(err)
          }
        })
    },
  }
}
