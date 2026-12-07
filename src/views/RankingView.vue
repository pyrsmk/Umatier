<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '../components/AppButton.vue'
import AppIcon from '../components/AppIcon.vue'
import BottomSheet from '../components/BottomSheet.vue'
import PageTitle from '../components/PageTitle.vue'
import TierBoard from '../components/TierBoard.vue'
import UmaPicker from '../components/UmaPicker.vue'
import { api } from '../api.js'
import { candidatesFor } from '../catalog.js'
import { me } from '../me.js'
import { pending, pendingFor, queueRanking } from '../outbox.js'
import { toast } from '../toast.js'
import { addItems, emptyTiers, moveItem, placed } from '../tiers.js'

const route = useRoute()
const router = useRouter()
const id = route.params.id
const list = ref(null)
const tiers = ref(emptyTiers())
const saving = ref(false)
const pickerRank = ref('')
const leaving = ref(false)
const error = ref('')
let timer = null

const candidates = computed(() => {
  if (!list.value) return []
  const taken = new Set(placed(tiers.value))
  return candidatesFor(list.value).filter((item) => !taken.has(item))
})
const status = computed(() => {
  if (saving.value) return { icon: 'clock', label: 'Saving…' }
  if (pending.value[id]) return { icon: 'clock', label: 'Waiting to sync' }
  return { icon: 'check', label: 'Saved' }
})

api
  .list(id)
  .then((data) => {
    list.value = data.list
    tiers.value = { ...emptyTiers(), ...(pendingFor(id) ?? data.mine ?? {}) }
  })
  .catch((err) => (error.value = err.message))

async function save() {
  timer = null
  await queueRanking(id, tiers.value)
  saving.value = false
}

function update(next) {
  if (JSON.stringify(next) === JSON.stringify(tiers.value)) return
  tiers.value = next
  saving.value = true
  clearTimeout(timer)
  timer = setTimeout(save, 600)
}

function add(ids) {
  update(addItems(tiers.value, pickerRank.value, ids))
  pickerRank.value = ''
}

async function share() {
  await navigator.clipboard.writeText(`${window.location.origin}/l/${id}/u/${me.profile.id}`)
  toast('Link copied to clipboard')
}

async function leave() {
  try {
    await api.leave(id)
    toast('You left this list')
    router.push('/me')
  } catch (err) {
    toast(err.message)
  }
}

onBeforeUnmount(() => {
  if (timer) {
    clearTimeout(timer)
    save()
  }
})
</script>

<template>
  <main class="page">
    <template v-if="list">
      <PageTitle>
        {{ list.title }}
        <template #aside>
          <span class="status" :class="status.icon"><AppIcon :name="status.icon" :size="14" />{{ status.label }}</span>
          <button type="button" class="share" aria-label="Share my ranking" @click="share"><AppIcon name="link" /></button>
        </template>
      </PageTitle>
      <TierBoard :tiers="tiers" editable @add="pickerRank = $event" @move="({ id: item, rank, beforeId }) => update(moveItem(tiers, item, rank, beforeId))" />
      <button type="button" class="leave" @click="leaving = true">Leave this list</button>
      <UmaPicker :open="Boolean(pickerRank)" :rank="pickerRank" :candidates="candidates" @close="pickerRank = ''" @add="add" />
      <BottomSheet :open="leaving" title="Leave this list?" @close="leaving = false">
        <p class="muted">Your ranking will be removed and stop counting in the community vote. A list nobody ranks anymore disappears.</p>
        <template #footer>
          <AppButton variant="ghost" class="half" @click="leaving = false">Stay</AppButton>
          <AppButton class="half" @click="leave">Leave</AppButton>
        </template>
      </BottomSheet>
    </template>
    <p v-else-if="error" class="muted">{{ error }}</p>
  </main>
</template>

<style scoped>
.status {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: var(--s1);
  padding: var(--s1) var(--s2);
  border-radius: 999px;
  background: var(--surface);
  color: var(--muted);
  font-size: var(--text-small);
  font-weight: 800;
}

.status.check {
  color: var(--ok);
}

.share {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--s11);
  height: var(--s11);
  border: 0;
  border-radius: 50%;
  background: var(--button);
  color: #ffffff;
}

.leave {
  align-self: center;
  min-height: var(--s11);
  padding: 0 var(--s4);
  border: 0;
  background: transparent;
  color: var(--muted);
  font-weight: 700;
  text-decoration: underline;
}

.half {
  flex: 1;
}
</style>
