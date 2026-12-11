import { computed, ref } from 'vue'

const url = '/api/auth'
const KEY = 'umatier:session'
const RETURN = 'signed_in'
const MARGIN = 30_000

export const returningFromSignIn = new URL(window.location.href).searchParams.has(RETURN)

let cached = JSON.parse(localStorage.getItem(KEY) ?? 'null')
let inFlight = null

const currentUser = ref(cached?.user ?? null)

export const signedIn = computed(() => Boolean(currentUser.value))

function expiryOf(token) {
  try {
    const [, payload] = token.split('.')
    const { exp } = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')))
    return exp ? exp * 1000 : 0
  } catch {
    return 0
  }
}

function remember(next) {
  cached = next
  currentUser.value = next?.user ?? null
  if (next) localStorage.setItem(KEY, JSON.stringify(next))
  else localStorage.removeItem(KEY)
}

function cleanUrl() {
  const here = new URL(window.location.href)
  if (!here.searchParams.has(RETURN)) return
  here.searchParams.delete(RETURN)
  window.history.replaceState({}, '', here.pathname + here.search + here.hash)
}

const json = (payload) => ({ method: 'POST', body: JSON.stringify(payload) })

async function call(path, options = {}) {
  const res = await fetch(`${url}${path}`, {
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
  remember(data?.user && token ? { token, user: data.user, expiresAt: expiryOf(token) } : null)
  cleanUrl()
  return cached
}

export function refreshSession() {
  inFlight ??= load()
    .catch(() => remember(null))
    .finally(() => (inFlight = null))
  return inFlight
}

export async function accessToken() {
  if (!cached) return null
  if (cached.expiresAt - MARGIN > Date.now()) return cached.token
  return (await refreshSession())?.token ?? null
}

export async function signInWithGoogle(next = '/') {
  const back = new URL(next, window.location.origin)
  const errorCallbackURL = back.href
  back.searchParams.set(RETURN, '')
  const { data } = await call('/sign-in/social', json({ provider: 'google', callbackURL: back.href, errorCallbackURL }))
  window.location.href = data.url
}

export async function signOut() {
  await call('/sign-out', json({})).catch(() => null)
  remember(null)
}
