import { toNodeHandler } from 'better-auth/node'
import { auth } from '../_lib/auth.js'
import { migrate } from '../_lib/db.js'

const handle = toNodeHandler(auth)

export default async function authRoute(req, res) {
  await migrate()
  return handle(req, res)
}
