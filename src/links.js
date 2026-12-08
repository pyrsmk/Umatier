import { slugOf } from '../shared/text.js'

const handle = (profile) => profile.name.toLowerCase()

export const listPath = (list) => `/l/${slugOf(list.title)}`

export const trainersPath = (list) => `${listPath(list)}/trainers`

export const editPath = (list) => `${listPath(list)}/edit`

export const rankingPath = (list, profile) => `${listPath(list)}/u/${handle(profile)}`

export const profilePath = (profile) => `/u/${handle(profile)}`

export const isSelf = (ref, profile) => Boolean(profile) && [profile.id, handle(profile)].includes(ref.toLowerCase())
