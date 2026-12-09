import { one, transaction } from '../_lib/db.js'
import { body, fail, handler, param, send } from '../_lib/http.js'
import { listSummaries, profileOf } from '../_lib/rankings.js'
import { cleanTitle, titleKey } from '../_lib/text.js'

const MAX_TITLE = 80
const MAX_GROUPS = 20
const PAGE = 50

export default handler(
  {
    async GET(req, res) {
      const key = titleKey(param(req, 'q'))
      const offset = Math.max(0, Number.parseInt(param(req, 'offset'), 10) || 0)
      const lists = await listSummaries({ key, limit: PAGE, offset })
      const exact = key ? await one('select id, title from lists where title_key = $1', [key]) : null
      send(res, 200, { lists, exact })
    },

    async POST(req, res) {
      const input = await body(req)
      const title = cleanTitle(input.title)
      const key = titleKey(title)
      const groups = Array.isArray(input.groups) ? [...new Set(input.groups.filter((g) => typeof g === 'string' && g.length <= 30))] : []
      if (!key || title.length > MAX_TITLE) return fail(res, 400, 'invalid_title', 'The title is empty or too long')
      if (!groups.length || groups.length > MAX_GROUPS) return fail(res, 400, 'invalid_groups', 'Pick at least one outfit group')
      if (!(await profileOf(req.userId))) return fail(res, 403, 'profile_required', 'Create your profile first')

      const id = await transaction(async (sql) => {
        const [list] = await sql(
          'insert into lists (title, title_key, groups, others, jp) values ($1, $2, $3, $4, $5) on conflict (title_key) do nothing returning id',
          [title, key, groups, Boolean(input.others), Boolean(input.jp)],
        )
        if (!list) return null
        await sql('insert into rankings (list_id, user_id) values ($1, $2)', [list.id, req.userId])
        return list.id
      })
      if (!id) {
        const existing = await one('select id from lists where title_key = $1', [key])
        return send(res, 409, { code: 'list_exists', error: 'A list with this title already exists', id: existing?.id })
      }
      send(res, 201, { id })
    },
  },
  { open: ['GET'] },
)
