import { fail, handler, param, send } from '../../_lib/http.js'
import { profileByRef, profileRankings } from '../../_lib/rankings.js'

export default handler(
  {
    async GET(req, res) {
      const profile = await profileByRef(param(req, 'id'))
      if (!profile) return fail(res, 404, 'profile_not_found', 'This trainer does not exist')
      send(res, 200, { rankings: await profileRankings(profile.id) })
    },
  },
  { open: ['GET'] },
)
