import { createRemoteJWKSet, jwtVerify } from 'jose'

let jwks
let issuer

function verifier() {
  const base = process.env.NEON_AUTH_BASE_URL
  if (!base) throw new Error('NEON_AUTH_BASE_URL is missing')
  jwks ??= createRemoteJWKSet(new URL(`${base.replace(/\/$/, '')}/.well-known/jwks.json`))
  issuer ??= new URL(base).origin
  return { jwks, issuer }
}

export async function userFromRequest(req) {
  const header = req.headers?.authorization ?? ''
  if (!header.startsWith('Bearer ')) return null
  const token = header.slice(7).trim()
  if (!token) return null

  try {
    const { jwks, issuer } = verifier()
    const { payload } = await jwtVerify(token, jwks, { issuer })
    return payload.sub ?? null
  } catch (err) {
    console.warn('[auth] token rejected:', err.message)
    return null
  }
}
