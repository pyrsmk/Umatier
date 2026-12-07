import { handler, param, send } from '../_lib/http.js'
import { profileByName } from '../_lib/rankings.js'
import { validName } from '../_lib/text.js'

export default handler(
  {
    async GET(req, res) {
      const name = param(req, 'name')
      if (!validName(name)) return send(res, 200, { available: false })
      const owner = await profileByName(name)
      send(res, 200, { available: !owner || owner.id === req.userId })
    },
  },
  { open: ['GET'] },
)
