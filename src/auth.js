import { computed, ref } from 'vue'
import { createAuthClient } from '@neondatabase/neon-js/auth'

const url = import.meta.env.VITE_NEON_AUTH_URL
const KEY = 'umatier:session'
const VERIFIER = 'neon_auth_session_verifier'
const MARGIN = 30_000

export const client = url ? createAuthClient(url) : null

export const returningFromSignIn = new URL(window.location.href).searchParams.has(VERIFIER)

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
  if (!here.searchParams.has(VERIFIER)) return
  here.searchParams.delete(VERIFIER)
  window.history.replaceState({}, '', here.pathname + here.search + here.hash)
}

async function load() {
  const { data } = await client.getSession()
  const token = data?.session?.token ?? null
  remember(token ? { token, user: data.user, expiresAt: expiryOf(token) } : null)
  cleanUrl()
  return cached
}

export function refreshSession() {
  if (!client) return Promise.resolve(null)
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
  const { error } = await client.signIn.social({ provider: 'google', callbackURL: `${window.location.origin}${next}` })
  if (error) throw new Error(error.message ?? 'Google sign-in failed.')
}

export async function signOut() {
  await client?.signOut()
  remember(null)
}
