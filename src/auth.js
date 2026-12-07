import { computed, ref } from 'vue'
import { createAuthClient } from '@neondatabase/neon-js/auth'

const url = import.meta.env.VITE_NEON_AUTH_URL

export const client = url ? createAuthClient(url) : null

const currentUser = ref(null)

export const signedIn = computed(() => Boolean(currentUser.value))

let cached = null
let inFlight = null

function expiryOf(token) {
  try {
    const [, payload] = token.split('.')
    const { exp } = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')))
    return exp ? exp * 1000 : 0
  } catch {
    return 0
  }
}

function cleanUrl() {
  const here = new URL(window.location.href)
  if (!here.searchParams.has('neon_auth_session_verifier')) return
  here.searchParams.delete('neon_auth_session_verifier')
  window.history.replaceState({}, '', here.pathname + here.search + here.hash)
}

async function load() {
  const { data } = await client.getSession()
  const token = data?.session?.token ?? null
  cached = { token, user: data?.user ?? null, expiresAt: token ? expiryOf(token) : 0 }
  currentUser.value = cached.user
  cleanUrl()
  return cached
}

async function session({ force = false } = {}) {
  if (!client) return null
  if (!force && cached && cached.expiresAt - 30_000 > Date.now()) return cached
  inFlight ??= load().finally(() => {
    inFlight = null
  })
  return inFlight
}

export async function refreshSession() {
  if (!client) return null
  try {
    await session({ force: true })
  } catch {
    cached = null
    currentUser.value = null
  }
  return currentUser.value
}

export async function accessToken() {
  const current = await session().catch(() => null)
  return current?.token ?? null
}

export async function signInWithGoogle(next = '/') {
  const { error } = await client.signIn.social({ provider: 'google', callbackURL: `${window.location.origin}${next}` })
  if (error) throw new Error(error.message ?? 'Google sign-in failed.')
}

export async function signOut() {
  await client?.signOut()
  cached = null
  currentUser.value = null
}
