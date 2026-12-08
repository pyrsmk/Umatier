import { fail, handler, param, send } from '../../_lib/http.js'
import { listByRef, trainersOf } from '../../_lib/rankings.js'

export default handler(
  {
    async GET(req, res) {
      const list = await listByRef(param(req, 'id'))
      if (!list) return fail(res, 404, 'list_not_found', 'This list does not exist')
      send(res, 200, { list, trainers: await trainersOf(list.id) })
    },
  },
  { open: ['GET'] },
)
