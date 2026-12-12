import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

let pool
let ready

export function db() {
  if (!pool) {
    if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set')
    pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 })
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
