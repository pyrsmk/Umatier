import { fail, handler, param, send } from '../../_lib/http.js'
import { isUuid, listSummary, profileOf, rankingOf } from '../../_lib/rankings.js'

export default handler(
  {
    async GET(req, res) {
      const listId = param(req, 'list')
      const userId = param(req, 'user')
      const [list, profile, ranking] = isUuid(listId)
        ? await Promise.all([listSummary(listId), profileOf(userId), rankingOf(listId, userId)])
        : []
      if (!list || !profile || !ranking) return fail(res, 404, 'ranking_not_found', 'This ranking does not exist')
      send(res, 200, { list, profile, ...ranking })
    },
  },
  { open: ['GET'] },
)
