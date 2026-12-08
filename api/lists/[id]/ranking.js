import { one, query, transaction } from '../../_lib/db.js'
import { body, fail, handler, param, send } from '../../_lib/http.js'
import { cleanMove, cleanTiers, isUuid, profileOf } from '../../_lib/rankings.js'
import { moveItems } from '../../../shared/tiers.js'

export default handler({
  async PUT(req, res) {
    const id = param(req, 'id')
    const tiers = cleanTiers((await body(req)).tiers)
    if (!tiers) return fail(res, 400, 'invalid_tiers', 'The ranking is malformed')
    if (!isUuid(id) || !(await one('select 1 from lists where id = $1', [id]))) {
      return fail(res, 404, 'list_not_found', 'This list does not exist')
    }
    if (!(await profileOf(req.userId))) return fail(res, 403, 'profile_required', 'Create your profile first')
    const saved = await one(
      `insert into rankings (list_id, user_id, tiers) values ($1, $2, $3)
       on conflict (list_id, user_id) do update set tiers = excluded.tiers, updated_at = now()
       returning updated_at as "updatedAt"`,
      [id, req.userId, tiers],
    )
    send(res, 200, saved)
  },

  async PATCH(req, res) {
    const id = param(req, 'id')
    const move = cleanMove(await body(req))
    if (!move) return fail(res, 400, 'invalid_move', 'The move is malformed')
    if (!isUuid(id) || !(await one('select 1 from lists where id = $1', [id]))) {
      return fail(res, 404, 'list_not_found', 'This list does not exist')
    }
    if (!(await profileOf(req.userId))) return fail(res, 403, 'profile_required', 'Create your profile first')
    const saved = await transaction(async (sql) => {
      const [ranking] = await sql('select tiers from rankings where list_id = $1 and user_id = $2 for update', [id, req.userId])
      if (!ranking && !move.rank) return { updatedAt: null }
      const tiers = moveItems(ranking?.tiers, move.ids, move.rank, move.before)
      const [row] = await sql(
        `insert into rankings (list_id, user_id, tiers) values ($1, $2, $3)
         on conflict (list_id, user_id) do update set tiers = excluded.tiers, updated_at = now()
         returning updated_at as "updatedAt"`,
        [id, req.userId, tiers],
      )
      return row
    })
    send(res, 200, saved)
  },

  async DELETE(req, res) {
    const id = param(req, 'id')
    if (isUuid(id)) await query('delete from rankings where list_id = $1 and user_id = $2', [id, req.userId])
    send(res, 200, { removed: true })
  },
})
