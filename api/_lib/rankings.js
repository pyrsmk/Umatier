import { query, one } from './db.js'
import { RANKS } from '../../shared/tiers.js'
import { titleKey } from './text.js'
const MAX_ITEMS = 2000
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export const isUuid = (id) => UUID.test(id ?? '')

export function cleanTiers(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null
  if (Object.keys(input).some((rank) => !RANKS.includes(rank))) return null
  const seen = new Set()
  const tiers = {}
  for (const rank of RANKS) {
    const items = input[rank] ?? []
    if (!Array.isArray(items)) return null
    for (const item of items) {
      if (typeof item !== 'string' || !item || item.length > 40 || seen.has(item)) return null
      seen.add(item)
    }
    tiers[rank] = items
  }
  return seen.size <= MAX_ITEMS ? tiers : null
}

const validItem = (item) => typeof item === 'string' && item.length > 0 && item.length <= 40

export function cleanMove(input) {
  const { ids, rank = null, before = null } = input ?? {}
  if (!Array.isArray(ids) || !ids.length || ids.length > MAX_ITEMS || !ids.every(validItem)) return null
  if (rank !== null && !RANKS.includes(rank)) return null
  if (before !== null && !validItem(before)) return null
  return { ids: [...new Set(ids)], rank, before }
}

const SCORES = `
  select e.item as id, round(avg(v.value)::numeric, 2)::float as score
    from rankings r
   cross join lateral jsonb_each(r.tiers) as t(rank, items)
   cross join lateral jsonb_array_elements_text(t.items) as e(item)
    join (values ('SS', 10), ('S', 8.5), ('A', 7), ('B', 5.5), ('C', 4), ('D', 2.5), ('E', 1)) as v(rank, value) on v.rank = t.rank
   where r.list_id = $1
   group by e.item
   order by score desc, e.item`

const SUMMARY = `
  select l.id, l.title, l.groups, l.others, l.jp, l.created_at as "createdAt",
         (select count(*)::int from rankings r where r.list_id = l.id) as trainers,
         coalesce((select json_agg(s.id order by s.score desc, s.id) from (${SCORES.replace('$1', 'l.id')} limit 8) s), '[]') as top
    from lists l`

const PROFILE = `select user_id as id, name, avatar, created_at as "createdAt" from profiles`

export const communityScores = (listId) => query(SCORES, [listId])

export const listSummary = (id) => one(`${SUMMARY} where l.id = $1`, [id])

export const listByRef = (ref) => (isUuid(ref) ? listSummary(ref) : one(`${SUMMARY} where l.title_key = $1`, [titleKey(ref)]))

export function listSummaries({ key, limit, offset }) {
  const order = 'trainers desc, l.created_at desc, l.id'
  return key
    ? query(
        `${SUMMARY} where strpos(l.title_key, $1) > 0 order by strpos(l.title_key, $1), length(l.title_key), ${order} limit $2 offset $3`,
        [key, limit, offset],
      )
    : query(`${SUMMARY} order by ${order} limit $1 offset $2`, [limit, offset])
}

export const profileOf = (userId) => one(`${PROFILE} where user_id = $1`, [userId])

export const profileByName = (name) => one(`${PROFILE} where lower(name) = lower($1)`, [name])

export const profileByRef = (ref) => (isUuid(ref) ? profileOf(ref) : profileByName(ref ?? ''))

export function profileRankings(userId) {
  return query(
    `select r.tiers, r.updated_at as "updatedAt", row_to_json(l) as list
       from rankings r
       join (${SUMMARY}) l on l.id = r.list_id
      where r.user_id = $1
      order by r.updated_at desc`,
    [userId],
  )
}

export function rankingOf(listId, userId) {
  return one(`select tiers, updated_at as "updatedAt" from rankings where list_id = $1 and user_id = $2`, [listId, userId])
}

export function trainersOf(listId) {
  return query(
    `select p.user_id as id, p.name, p.avatar, r.updated_at as "updatedAt"
       from rankings r
       join profiles p on p.user_id = r.user_id
      where r.list_id = $1
      order by r.updated_at desc
      limit 200`,
    [listId],
  )
}
