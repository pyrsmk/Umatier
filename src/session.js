import { computed, inject, reactive } from 'vue'

export const SESSION = Symbol('session')

const AUTH = '/api/auth'
const MARGIN = 30_000
const SIGNED_OUT = { token: null, user: null, expiresAt: 0, profile: null }

function expiryOf(token) {
  try {
    const [, payload] = token.split('.')
    const { exp } = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')))
    return exp ? exp * 1000 : 0
  } catch {
    return 0
  }
}

export function createSession(transport, initial) {
  const state = reactive({ ...SIGNED_OUT, ...initial, signInNext: null })
  let inFlight = null

  async function call(path, options = {}) {
    const res = await transport(`${AUTH}${path}`, {
      ...options,
      headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    })
    const data = await res.json().catch(() => null)
    if (!res.ok) throw new Error(data?.message ?? 'Sign-in failed, try again.')
    return { data, res }
  }

  async function load() {
    const { data, res } = await call('/get-session')
    const token = res.headers.get('set-auth-jwt')
    if (!data?.user || !token) return Object.assign(state, SIGNED_OUT)
    Object.assign(state, { token, user: { id: data.user.id }, expiresAt: expiryOf(token) })
  }

  const session = {
    state,
    signedIn: computed(() => Boolean(state.user)),

    refresh() {
      inFlight ??= load()
        .catch(() => Object.assign(state, SIGNED_OUT))
        .finally(() => (inFlight = null))
      return inFlight
    },

    async accessToken() {
      if (!state.token) return null
      if (state.expiresAt - MARGIN > Date.now()) return state.token
      await session.refresh()
      return state.token
    },

    askSignIn(next) {
      state.signInNext = next
    },

    async signInWithGoogle(next = '/') {
      const back = new URL(next, window.location.origin).href
      const { data } = await call('/sign-in/social', { method: 'POST', body: JSON.stringify({ provider: 'google', callbackURL: back, errorCallbackURL: back }) })
      window.location.href = data.url
    },

    async signOut() {
      await call('/sign-out', { method: 'POST', body: '{}' }).catch(() => null)
      Object.assign(state, SIGNED_OUT)
    },

    snapshot() {
      const { token, user, expiresAt, profile } = state
      return { token, user, expiresAt, profile }
    },
  }
  return session
}

export const useSession = () => inject(SESSION)
