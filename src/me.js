import { reactive } from 'vue'
import { api, ApiError } from './api.js'
import { refreshSession, returningFromSignIn, signedIn, signOut as endSession } from './auth.js'
import { flush } from './outbox.js'

const KEY = 'umatier:profile'

export const me = reactive({ profile: JSON.parse(localStorage.getItem(KEY) ?? 'null') })

function remember(profile) {
  me.profile = profile
  localStorage.setItem(KEY, JSON.stringify(profile))
  return profile
}

export async function loadMe() {
  if (!signedIn.value) return remember(null)
  try {
    return remember((await api.me()).profile)
  } catch (err) {
    if (err instanceof ApiError && err.code === 'profile_not_found') return remember(null)
    return me.profile
  }
}

export async function saveMe(profile) {
  return remember((await api.saveMe(profile)).profile)
}

export async function signOut() {
  await endSession()
  remember(null)
}

const resuming = returningFromSignIn || (Boolean(me.profile) && !signedIn.value)

export const ready = resuming ? refreshSession().then(loadMe) : Promise.resolve(me.profile)

ready.then(() => (resuming ? null : loadMe())).then(() => flush())
