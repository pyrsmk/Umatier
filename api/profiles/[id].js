import { fail, handler, param, send } from '../_lib/http.js'
import { profileOf, profileRankings } from '../_lib/rankings.js'

export default handler(
  {
    async GET(req, res) {
      const id = param(req, 'id')
      const profile = await profileOf(id)
      if (!profile) return fail(res, 404, 'profile_not_found', 'This trainer does not exist')
      send(res, 200, { profile, rankings: await profileRankings(id) })
    },
  },
  { open: ['GET'] },
)
