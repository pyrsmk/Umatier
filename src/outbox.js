import { ref } from 'vue'
import { api, OfflineError } from './api.js'
import { toast } from './toast.js'

const KEY = 'umatier:outbox'

export const pending = ref(JSON.parse(localStorage.getItem(KEY) ?? '{}'))

let running = null

function save() {
  localStorage.setItem(KEY, JSON.stringify(pending.value))
}

async function drain() {
  for (const [listId, tiers] of Object.entries(pending.value)) {
    try {
      await api.saveRanking(listId, tiers)
    } catch (err) {
      if (err instanceof OfflineError) return false
      toast(err.message)
    }
    if (pending.value[listId] === tiers) {
      const { [listId]: _, ...rest } = pending.value
      pending.value = rest
      save()
    }
  }
  return true
}

export function flush() {
  running ??= drain().finally(() => (running = null))
  return running
}

export function queueRanking(listId, tiers) {
  pending.value = { ...pending.value, [listId]: tiers }
  save()
  return flush()
}

export const pendingFor = (listId) => pending.value[listId] ?? null

window.addEventListener('online', () => flush())
