<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '../components/AppButton.vue'
import AppIcon from '../components/AppIcon.vue'
import BottomSheet from '../components/BottomSheet.vue'
import CountChip from '../components/CountChip.vue'
import QuickRankBanner from '../components/QuickRankBanner.vue'
import QuickRankSheet from '../components/QuickRankSheet.vue'
import TierBoard from '../components/TierBoard.vue'
import TitleCard from '../components/TitleCard.vue'
import TrainerBadge from '../components/TrainerBadge.vue'
import UmaPicker from '../components/UmaPicker.vue'
import { api } from '../api.js'
import { candidatesFor, groupsLabel } from '../catalog.js'
import { ago, fullDate } from '../format.js'
import { editPath, isSelf, listPath, rankingPath, trainersPath } from '../links.js'
import { me } from '../me.js'
import { flush, pending, pendingFor, queueMove, syncing } from '../outbox.js'
import { communityTiers, emptyTiers, moveItems, placed, RANKS } from '../tiers.js'
import { toast } from '../toast.js'

const route = useRoute()
const router = useRouter()
const listRef = route.params.list
const list = ref(null)
const scores = ref([])
const mine = ref(null)
const trainer = ref(null)
const editing = ref(false)
const pickerRank = ref('')
const quickRanking = ref(false)
const leaving = ref(false)
const error = ref('')

const user = computed(() => route.params.user ?? null)
const view = computed(() => (!user.value ? 'community' : isSelf(user.value, me.profile) ? 'mine' : 'trainer'))
const myTiers = computed(() => (list.value && pendingFor(list.value.id)) || mine.value?.tiers || null)
const ranked = computed(() => placed(myTiers.value ?? {}).length > 0)
const profile = computed(() => (view.value === 'mine' ? me.profile : trainer.value?.profile))
const personalTiers = computed(() => (view.value === 'mine' ? myTiers.value : trainer.value?.tiers) ?? emptyTiers())
const shownTiers = computed(() => (view.value === 'community' ? communityTiers(scores.value) : { ...emptyTiers(), ...personalTiers.value }))
const scoreOf = computed(() => (view.value === 'community' ? Object.fromEntries(scores.value.map(({ id, score }) => [id, score])) : null))
const subtitle = computed(() => (view.value === 'trainer' ? `${groupsLabel(list.value)} · ranked ${ago(trainer.value?.updatedAt)}` : groupsLabel(list.value)))
const candidates = computed(() => {
  if (!list.value) return []
  const taken = new Set(placed(myTiers.value))
  return candidatesFor(list.value).filter((item) => !taken.has(item))
})
const trainerLoaded = computed(() => trainer.value?.profile.name.toLowerCase() === user.value?.toLowerCase())
const missing = computed(() => view.value === 'trainer' && Boolean(list.value) && trainerLoaded.value && !trainer.value.tiers)
const ready = computed(() => Boolean(list.value) && (view.value !== 'trainer' || trainerLoaded.value))

const status = computed(() => {
  if (list.value && pending.value[list.value.id]) return syncing.value ? { icon: 'clock', label: 'Saving…' } : { icon: 'clock', label: 'Waiting to sync' }
  return { icon: 'check', label: 'Saved' }
})
const statusShown = ref(false)
let statusTimer = null

watch(
  () => status.value.label,
  (label, previous) => {
    clearTimeout(statusTimer)
    if (status.value.icon !== 'check') return (statusShown.value = view.value === 'mine')
    statusShown.value = Boolean(previous)
    if (previous) statusTimer = setTimeout(() => (statusShown.value = false), 2000)
  },
  { immediate: true },
)

function canonicalPath() {
  if (view.value === 'community') return listPath(list.value)
  return profile.value ? rankingPath(list.value, profile.value) : route.path
}

async function load() {
  const data = await api.list(listRef, view.value === 'trainer' ? user.value : null).catch((err) => {
    error.value = err.message
    return null
  })
  if (!data) return
  if (view.value === 'trainer' && !data.trainer) return (error.value = 'This trainer does not exist.')
  list.value = data.list
  scores.value = data.scores
  mine.value = pendingFor(data.list.id) ? { tiers: pendingFor(data.list.id), updatedAt: new Date().toISOString() } : data.mine
  trainer.value = data.trainer
  if (route.path !== canonicalPath()) router.replace({ path: canonicalPath(), query: route.query })
}

function startEditing() {
  editing.value = true
}

watch(
  () => [view.value, route.query.edit, list.value],
  () => {
    if (!list.value || view.value !== 'mine') return (editing.value = false)
    if (!editing.value && (route.query.edit !== undefined || !myTiers.value)) startEditing()
  },
)

watch(
  user,
  () => {
    error.value = ''
    if (!list.value || (view.value === 'trainer' && !trainerLoaded.value)) load()
  },
  { immediate: true },
)

function update({ ids, rank, before = null }) {
  const move = { ids, rank: RANKS.includes(rank) ? rank : null, before }
  const tiers = moveItems(myTiers.value, move.ids, move.rank, move.before)
  mine.value = { tiers, updatedAt: new Date().toISOString() }
  queueMove(list.value.id, tiers, move)
}

function add(ids) {
  update({ ids, rank: pickerRank.value })
  pickerRank.value = ''
}

async function visualize() {
  if (!myTiers.value) return router.push(listPath(list.value))
  editing.value = false
  router.replace({ query: {} })
  await flush()
  if (!pendingFor(list.value.id)) load()
}

async function share() {
  await navigator.clipboard.writeText(`${window.location.origin}${canonicalPath()}`)
  toast('Link copied to clipboard')
}

async function leave() {
  try {
    await api.leave(list.value.id)
    toast('You left this list')
    router.push('/')
  } catch (err) {
    toast(err.message)
  }
}

onBeforeUnmount(() => clearTimeout(statusTimer))
</script>

<template>
  <main class="page view">
    <template v-if="ready && !missing">
      <TitleCard class="header fade-in" :title="list.title">
        <template #badge><CountChip :count="list.trainers" :to="trainersPath(list)" /></template>
        <template #subtitle><AppIcon name="outfit" :size="14" />{{ subtitle }}</template>
        <template #tools>
          <template v-if="view === 'community'">
            <AppButton v-if="ranked" variant="ghost" :to="rankingPath(list, me.profile)"><AppIcon name="eye" :size="16" />Show my ranking</AppButton>
            <AppButton v-else variant="ghost" :to="editPath(list)"><AppIcon name="plus" :size="16" />Add my ranking</AppButton>
            <AppButton @click="share"><AppIcon name="link" :size="16" />Share</AppButton>
          </template>
          <template v-else>
            <AppButton v-if="!editing" variant="ghost" :to="listPath(list)"><AppIcon name="lists" :size="16" />Community ranking</AppButton>
            <AppButton v-if="!editing" @click="share"><AppIcon name="link" :size="16" />Share</AppButton>
            <template v-if="view === 'mine'">
              <AppButton v-if="editing" @click="visualize"><AppIcon name="eye" :size="16" />Visualize</AppButton>
              <AppButton v-else variant="ghost" @click="startEditing"><AppIcon name="edit" :size="16" />Edit</AppButton>
            </template>
            <Transition name="fade">
              <span v-if="statusShown" class="status" :class="status.icon"><AppIcon :name="status.icon" :size="16" />{{ status.label }}</span>
            </Transition>
          </template>
        </template>
        <template v-if="view !== 'community'" #side><TrainerBadge :profile="profile" /></template>
        <template #note>Created the {{ fullDate(list.createdAt) }}</template>
      </TitleCard>
      <QuickRankBanner v-if="editing && candidates.length" class="fade-in" :count="candidates.length" @start="quickRanking = true" />
      <TierBoard
        :key="`${view}-${editing}`"
        class="fade-in"
        :list="list"
        :tiers="shownTiers"
        :scores="scoreOf"
        :editable="editing"
        @add="pickerRank = $event"
        @move="({ id: item, rank, beforeId }) => update({ ids: [item], rank, before: beforeId })"
      />
      <button v-if="editing" type="button" class="leave" @click="leaving = true">Leave this list</button>
      <div v-else-if="view === 'trainer'" class="actions">
        <AppButton :to="editPath(list)">{{ ranked ? 'Edit my ranking' : 'Add my ranking' }}</AppButton>
      </div>
      <UmaPicker :open="Boolean(pickerRank)" :rank="pickerRank" :candidates="candidates" @close="pickerRank = ''" @add="add" />
      <QuickRankSheet
        :open="quickRanking"
        :list="list"
        :tiers="shownTiers"
        :candidates="candidates"
        @close="quickRanking = false"
        @rank="(item, rank) => update({ ids: [item], rank })"
      />
      <BottomSheet :open="leaving" title="Leave this list?" centered @close="leaving = false">
        <p class="muted">Your ranking will be removed and stop counting in the community vote. A list nobody ranks anymore disappears.</p>
        <template #footer>
          <AppButton variant="ghost" class="half" @click="leaving = false">Stay</AppButton>
          <AppButton class="half" @click="leave">Leave</AppButton>
        </template>
      </BottomSheet>
    </template>
    <p v-else-if="missing" class="muted">This ranking no longer exists.</p>
    <p v-else-if="error" class="muted">{{ error }}</p>
  </main>
</template>

<style scoped>
.view {
  padding-top: var(--s10);
}

.header {
  margin-bottom: var(--s6);
}

.status {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: var(--s2);
  height: var(--s11);
  padding: 0 var(--s4);
  border-radius: 999px;
  background: var(--card-2);
  color: var(--warn);
  font-family: var(--font-display);
  font-size: var(--text-card);
  font-weight: 800;
  letter-spacing: 0.4px;
  white-space: nowrap;
}

.status.check {
  color: var(--ok);
}

.leave {
  align-self: center;
  min-height: var(--s11);
  padding: 0 var(--s4);
  border: 0;
  background: transparent;
  color: var(--danger);
  font-weight: 600;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.actions {
  display: flex;
  gap: var(--s3);
}

.actions > * {
  flex: 1;
}

.half {
  flex: 1;
}

@media (max-width: 560px) {
  .view {
    padding-top: var(--s6);
  }

  .header {
    margin-bottom: 0;
  }
}
</style>
