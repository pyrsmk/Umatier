import { accessToken } from './auth.js'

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

async function request(path, options = {}) {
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
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(data.code, res.status, data)
  return data
}

const json = (method, payload) => ({ method, body: JSON.stringify(payload) })

export const api = {
  lists: ({ q = '', sort = 'popular' } = {}) => request(`/lists?${new URLSearchParams({ q, sort })}`),
  createList: (payload) => request('/lists', json('POST', payload)),
  list: (id) => request(`/lists/${id}`),
  trainers: (id) => request(`/lists/${id}/trainers`),
  saveRanking: (id, tiers) => request(`/lists/${id}/ranking`, json('PUT', { tiers })),
  leave: (id) => request(`/lists/${id}/ranking`, { method: 'DELETE' }),
  ranking: (listId, userId) => request(`/rankings/${listId}/${userId}`),
  profile: (id) => request(`/profiles/${id}`),
  me: () => request('/me'),
  saveMe: (profile) => request('/me', json('PUT', profile)),
  nameAvailable: (name) => request(`/names/${encodeURIComponent(name)}`).then((data) => data.available),
}
