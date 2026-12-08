import { ref } from 'vue'
import { api, OfflineError } from './api.js'
import { toast } from './toast.js'

const KEY = 'umatier:outbox'

const stored = JSON.parse(localStorage.getItem(KEY) ?? '{}')

export const pending = ref(
  Object.fromEntries(Object.entries(stored).map(([listId, entry]) => [listId, entry.ops ? entry : { tiers: entry, ops: [{ tiers: entry }] }])),
)
export const syncing = ref(false)

let running = null
let interrupted = false

function save() {
  localStorage.setItem(KEY, JSON.stringify(pending.value))
}

function sent(listId) {
  const { [listId]: entry, ...rest } = pending.value
  const ops = entry.ops.slice(1)
  pending.value = ops.length ? { ...rest, [listId]: { ...entry, ops } } : rest
  save()
}

const send = (listId, op) => (op.tiers ? api.saveRanking(listId, op.tiers) : api.moveInRanking(listId, op))

async function drain() {
  const failed = new Set()
  let listId
  while ((listId = Object.keys(pending.value).find((id) => !failed.has(id)))) {
    try {
      await send(listId, pending.value[listId].ops[0])
      sent(listId)
    } catch (err) {
      if (err instanceof OfflineError) return (interrupted = true)
      failed.add(listId)
    }
  }
  if (failed.size) return toast('Your rankings couldn’t sync, we’ll try again later.')
  if (interrupted) toast('Your rankings are synced.')
  interrupted = false
}

export function flush() {
  syncing.value = true
  running ??= drain().finally(() => {
    running = null
    syncing.value = false
  })
  return running
}

export function queueMove(listId, tiers, move) {
  const ops = pending.value[listId]?.ops ?? []
  pending.value = { ...pending.value, [listId]: { tiers, ops: [...ops, move] } }
  save()
  return flush()
}

export const pendingFor = (listId) => pending.value[listId]?.tiers ?? null

window.addEventListener('online', () => flush())
