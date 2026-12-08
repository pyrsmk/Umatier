import { fail, handler, param, send } from '../_lib/http.js'
import { communityScores, listByRef, profileByRef, rankingOf } from '../_lib/rankings.js'

async function trainerRanking(listId, ref, userId) {
  const profile = ref ? await profileByRef(ref) : null
  if (!profile || profile.id === userId) return null
  const ranking = await rankingOf(listId, profile.id)
  return ranking ? { profile, ...ranking } : { profile, tiers: null, updatedAt: null }
}

export default handler(
  {
    async GET(req, res) {
      const list = await listByRef(param(req, 'id'))
      if (!list) return fail(res, 404, 'list_not_found', 'This list does not exist')
      const [scores, mine, trainer] = await Promise.all([
        communityScores(list.id),
        req.userId ? rankingOf(list.id, req.userId) : null,
        trainerRanking(list.id, param(req, 'user'), req.userId),
      ])
      send(res, 200, { list, scores, mine, trainer })
    },
  },
  { open: ['GET'] },
)
