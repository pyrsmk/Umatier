import { accessToken, refreshSession } from './auth.js'
import { tracked } from './loading.js'

const MESSAGES = {
  list_exists: 'A list with this name already exists.',
  list_not_found: 'This list no longer exists.',
  ranking_not_found: 'This ranking no longer exists.',
  profile_not_found: 'This trainer does not exist.',
  profile_required: 'Create your trainer profile first.',
  name_taken: 'This name is already taken.',
  invalid_name: 'Use 3 to 20 letters or digits, no spaces.',
  invalid_title: 'Give your list a name.',
  invalid_groups: 'Pick at least one outfit group.',
  unauthenticated: 'Your session expired, sign in again.',
}

export class OfflineError extends Error {
  constructor() {
    super('You’re offline.')
  }
}

export class ApiError extends Error {
  constructor(code, status, data) {
    super(MESSAGES[code] ?? 'Something went wrong, try again.')
    this.code = code
    this.status = status
    this.data = data
  }
}

const request = (path, options) => tracked(() => send(path, options))

async function send(path, options = {}, retried = false) {
  const token = await accessToken()
  let res
  try {
    res = await fetch(`/api${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : null),
        ...(token ? { Authorization: `Bearer ${token}` } : null),
      },
    })
  } catch {
    throw new OfflineError()
  }
  if (res.status === 401 && token && !retried) {
    await refreshSession()
    return send(path, options, true)
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(data.code, res.status, data)
  return data
}

const json = (method, payload) => ({ method, body: JSON.stringify(payload) })

export const api = {
  lists: (sort) => request(`/lists?${new URLSearchParams({ sort })}`),
  search: (q) => request(`/lists?${new URLSearchParams({ q })}`),
  createList: (payload) => request('/lists', json('POST', payload)),
  list: (ref, user) => request(`/lists/${ref}${user ? `?${new URLSearchParams({ user })}` : ''}`),
  trainers: (id) => request(`/lists/${id}/trainers`),
  saveRanking: (id, tiers) => request(`/lists/${id}/ranking`, json('PUT', { tiers })),
  moveInRanking: (id, move) => request(`/lists/${id}/ranking`, json('PATCH', move)),
  leave: (id) => request(`/lists/${id}/ranking`, { method: 'DELETE' }),
  profile: (ref) => request(`/profiles/${ref}`),
  profileRankings: (ref) => request(`/profiles/${ref}/rankings`),
  me: () => request('/me'),
  saveMe: (profile) => request('/me', json('PUT', profile)),
  nameAvailable: (name) => request(`/names/${encodeURIComponent(name)}`).then((data) => data.available),
}
