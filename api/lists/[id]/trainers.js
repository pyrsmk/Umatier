import { fail, handler, param, send } from '../../_lib/http.js'
import { isUuid, listSummary, trainersOf } from '../../_lib/rankings.js'

export default handler(
  {
    async GET(req, res) {
      const id = param(req, 'id')
      const list = isUuid(id) ? await listSummary(id) : null
      if (!list) return fail(res, 404, 'list_not_found', 'This list does not exist')
      send(res, 200, { list, trainers: await trainersOf(id) })
    },
  },
  { open: ['GET'] },
)
