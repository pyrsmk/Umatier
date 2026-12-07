import { one } from './_lib/db.js'
import { body, fail, handler, send } from './_lib/http.js'
import { profileByName, profileOf } from './_lib/rankings.js'
import { validName } from './_lib/text.js'

export default handler({
  async GET(req, res) {
    const profile = await profileOf(req.userId)
    if (!profile) return fail(res, 404, 'profile_not_found', 'No profile yet')
    send(res, 200, { profile })
  },

  async PUT(req, res) {
    const { name, avatar } = await body(req)
    if (!validName(name)) return fail(res, 400, 'invalid_name', 'Use 3 to 20 letters or digits')
    if (typeof avatar !== 'string' || !avatar || avatar.length > 40) return fail(res, 400, 'invalid_avatar', 'Pick an avatar')
    const owner = await profileByName(name)
    if (owner && owner.id !== req.userId) return fail(res, 409, 'name_taken', 'This name is taken')
    try {
      await one(
        `insert into profiles (user_id, name, avatar) values ($1, $2, $3)
         on conflict (user_id) do update set name = excluded.name, avatar = excluded.avatar`,
        [req.userId, name, avatar],
      )
    } catch (err) {
      if (err.code === '23505') return fail(res, 409, 'name_taken', 'This name is taken')
      throw err
    }
    send(res, 200, { profile: await profileOf(req.userId) })
  },
})
