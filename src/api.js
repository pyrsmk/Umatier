import { inject } from 'vue'

export const API = Symbol('api')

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

const json = (method, payload) => ({ method, body: JSON.stringify(payload) })

export function createApi({ transport, session, preloaded = {}, record = () => {}, track = (work) => work() }) {
  const ready = { ...preloaded }

  async function send(path, options = {}, retried = false) {
    const token = await session.accessToken()
    let res
    try {
      res = await transport(`/api${path}`, {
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
      await session.refresh()
      return send(path, options, true)
    }
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new ApiError(data.code, res.status, data)
    return data
  }

  async function read(path) {
    if (path in ready) {
      const { data, error } = ready[path]
      delete ready[path]
      if (error) throw new ApiError(error.code, error.status, error.data)
      return data
    }
    try {
      const data = await track(() => send(path))
      record(path, { data })
      return data
    } catch (err) {
      if (err instanceof ApiError) record(path, { error: { code: err.code, status: err.status, data: err.data } })
      throw err
    }
  }

  const write = (path, options) => track(() => send(path, options))

  return {
    lists: ({ q = '', offset = 0 } = {}) => read(`/lists?${new URLSearchParams({ q, offset })}`),
    createList: (payload) => write('/lists', json('POST', payload)),
    list: (ref, user) => read(`/lists/${ref}${user ? `?${new URLSearchParams({ user })}` : ''}`),
    trainers: (id) => read(`/lists/${id}/trainers`),
    saveRanking: (id, tiers) => write(`/lists/${id}/ranking`, json('PUT', { tiers })),
    moveInRanking: (id, move) => write(`/lists/${id}/ranking`, json('PATCH', move)),
    leave: (id) => write(`/lists/${id}/ranking`, { method: 'DELETE' }),
    profile: (ref) => read(`/profiles/${ref}`),
    profileRankings: (ref) => read(`/profiles/${ref}/rankings`),
    me: () => read('/me'),
    saveMe: (profile) => write('/me', json('PUT', profile)),
    nameAvailable: (name) => read(`/names/${encodeURIComponent(name)}`).then((data) => data.available),
  }
}

export const useApi = () => inject(API)
