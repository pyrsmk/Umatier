import { match, routesIn } from '../server/router.js'

export function apiPlugin({ dir = 'api' } = {}) {
  return {
    name: 'umatier-api',
    configureServer(server) {
      let routes = routesIn(dir)

      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url, 'http://localhost')
        if (!url.pathname.startsWith('/api/')) return next()

        let found = match(routes, url.pathname.slice(4))
        if (!found) {
          routes = routesIn(dir)
          found = match(routes, url.pathname.slice(4))
        }
        if (!found) {
          res.statusCode = 404
          res.setHeader('Content-Type', 'application/json')
          return res.end(JSON.stringify({ code: 'not_found', error: `No route for ${url.pathname}` }))
        }

        req.query = { ...Object.fromEntries(url.searchParams), ...found.params }
        try {
          const mod = await server.ssrLoadModule(`/${dir}/${found.route.file}`)
          await mod.default(req, res)
        } catch (err) {
          server.ssrFixStacktrace(err)
          console.error(err)
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ code: 'server_error', error: err.message }))
        }
      })
    },
  }
}
