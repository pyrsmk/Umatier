import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

let pool
let ready

const URL_VARS = ['DATABASE_URL', 'STORAGE_DATABASE_URL', 'POSTGRES_URL', 'DATABASE_URL_UNPOOLED', 'POSTGRES_URL_NON_POOLING']

export function db() {
  if (!pool) {
    const found = URL_VARS.find((name) => process.env[name])
    if (!found) throw new Error(`No database URL found, looked for: ${URL_VARS.join(', ')}`)
    const connectionString = process.env[found]
    pool = new pg.Pool({
      connectionString,
      max: 3,
      ssl: connectionString.includes('localhost') ? false : { rejectUnauthorized: false },
    })
  }
  return pool
}

export function migrate() {
  ready ??= (async () => {
    const sql = await readFile(fileURLToPath(new URL('./schema.sql', import.meta.url)), 'utf8')
    await db().query(sql)
  })()
  return ready
}

export async function query(text, params) {
  await migrate()
  const { rows } = await db().query(text, params)
  return rows
}

export async function one(text, params) {
  const rows = await query(text, params)
  return rows[0] ?? null
}

export async function transaction(work) {
  await migrate()
  const client = await db().connect()
  try {
    await client.query('begin')
    const result = await work((text, params) => client.query(text, params).then((r) => r.rows))
    await client.query('commit')
    return result
  } catch (err) {
    await client.query('rollback')
    throw err
  } finally {
    client.release()
  }
}
