import { userFromRequest } from './auth.js'

export function handler(routes, { open = [] } = {}) {
  return async (req, res) => {
    const method = req.method?.toUpperCase()
    const route = routes[method]
    if (!route) {
      res.setHeader('Allow', Object.keys(routes).join(', '))
      return send(res, 405, { code: 'method_not_allowed', error: `Method ${method} not supported` })
    }
    try {
      req.userId = await userFromRequest(req)
      if (!req.userId && !open.includes(method)) {
        return send(res, 401, { code: 'unauthenticated', error: 'Authentication required' })
      }
      await route(req, res)
    } catch (err) {
      console.error(`[${method} ${req.url}]`, err)
      send(res, 500, { code: 'server_error', error: err.message ?? 'Unexpected error' })
    }
  }
}

export function send(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}

export function fail(res, status, code, error) {
  send(res, status, { code, error })
}

export async function body(req) {
  if (req.body && typeof req.body === 'object') return req.body
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  if (!chunks.length) return {}
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    return {}
  }
}

export function param(req, name) {
  return req.query?.[name] ?? new URL(req.url, 'http://x').searchParams.get(name)
}

export function originOf(req) {
  return `${req.headers['x-forwarded-proto'] ?? 'https'}://${req.headers.host}`
}
