import { fail, handler, param, send } from '../_lib/http.js'
import { communityScores, isUuid, listSummary, rankingOf } from '../_lib/rankings.js'

export default handler(
  {
    async GET(req, res) {
      const id = param(req, 'id')
      const list = isUuid(id) ? await listSummary(id) : null
      if (!list) return fail(res, 404, 'list_not_found', 'This list does not exist')
      const [scores, mine] = await Promise.all([communityScores(id), req.userId ? rankingOf(id, req.userId) : null])
      send(res, 200, { list, scores, mine: mine?.tiers ?? null })
    },
  },
  { open: ['GET'] },
)
