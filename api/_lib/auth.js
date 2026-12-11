import { betterAuth } from 'better-auth'
import { jwt } from 'better-auth/plugins'
import { db, migrate } from './db.js'

export const auth = betterAuth({
  basePath: '/api/auth',
  database: db(),
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },
  advanced: { database: { generateId: 'uuid' } },
  plugins: [jwt()],
})

export async function userFromRequest(req) {
  const header = req.headers?.authorization ?? ''
  if (!header.startsWith('Bearer ')) return null
  const token = header.slice(7).trim()
  if (!token) return null
  await migrate()
  const { payload } = await auth.api.verifyJWT({ body: { token } })
  return payload?.sub ?? null
}
