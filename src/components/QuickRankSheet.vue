<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AppButton from './AppButton.vue'
import AppIcon from './AppIcon.vue'
import BottomSheet from './BottomSheet.vue'
import { imageOf, nameOf, pickingOrder, titleOf, visibleIn } from '../catalog.js'
import { RANKS } from '../tiers.js'

const props = defineProps({
  open: Boolean,
  list: { type: Object, required: true },
  tiers: { type: Object, required: true },
  candidates: { type: Array, required: true },
})
const emit = defineEmits(['close', 'rank'])

const queue = ref([])
const index = ref(0)
const direction = ref('next')

const current = computed(() => queue.value[index.value] ?? null)
const rankOf = (id) => RANKS.find((rank) => props.tiers[rank]?.includes(id)) ?? null
const ranked = computed(() => queue.value.filter(rankOf).length)
const position = computed(() => `${Math.min(index.value + 1, queue.value.length)} / ${queue.value.length}`)
const progress = computed(() => `${(ranked.value / Math.max(1, queue.value.length)) * 100}%`)

watch(
  () => props.open,
  (open) => {
    if (!open) return
    queue.value = pickingOrder(props.candidates)
    index.value = 0
    direction.value = 'next'
  },
)

function go(step) {
  const next = Math.min(queue.value.length, Math.max(0, index.value + step))
  if (next === index.value) return
  direction.value = step > 0 ? 'next' : 'prev'
  index.value = next
}

function rank(rank) {
  if (!current.value) return
  emit('rank', current.value, rank)
  go(1)
}

function onKey(event) {
  if (!props.open || event.metaKey || event.ctrlKey || event.altKey) return
  const picked = RANKS[Number(event.key) - 1]
  if (picked) return rank(picked)
  if (event.key === 'ArrowLeft') go(-1)
  if (event.key === 'ArrowRight') go(1)
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <BottomSheet :open="open" title="Quick rank" centered @close="emit('close')">
    <template #aside><span class="position">{{ position }}</span></template>
    <div class="progress"><span :style="{ width: progress }" /></div>
    <div class="stage">
      <button type="button" class="arrow" aria-label="Previous uma" :disabled="index === 0" @click="go(-1)"><AppIcon name="back" /></button>
      <div class="window">
        <Transition :name="`slide-${direction}`">
          <div v-if="current" :key="current" class="slide">
            <img :src="imageOf(current)" :alt="nameOf(current)" draggable="false" />
            <p class="name">
              {{ nameOf(current) }}
              <span v-if="rankOf(current)" class="badge" :style="{ background: `var(--tier-${rankOf(current)})` }">{{ rankOf(current) }}</span>
            </p>
            <p v-if="titleOf(current)" class="title">{{ titleOf(current) }}</p>
          </div>
          <div v-else key="done" class="slide done">
            <p class="name">That’s everyone</p>
            <p class="muted">{{ ranked }} ranked · {{ queue.length - ranked }} skipped</p>
            <AppButton @click="emit('close')">Back to my ranking</AppButton>
          </div>
        </Transition>
      </div>
      <button type="button" class="arrow" aria-label="Skip this uma" :disabled="!current" @click="go(1)"><AppIcon name="chevron" /></button>
    </div>
    <div class="tiers">
      <button
        v-for="(tier, at) in RANKS"
        :key="tier"
        type="button"
        class="tier"
        :style="{ '--tint': `var(--tier-${tier})` }"
        :aria-label="`Rank ${tier}`"
        :disabled="!current"
        @click="rank(tier)"
      >
        <kbd>{{ at + 1 }}</kbd>
        <span class="rank">{{ tier }}</span>
        <span class="count">{{ visibleIn(list, tiers[tier] ?? []).length }}</span>
      </button>
    </div>
  </BottomSheet>
</template>

<style scoped>
.position {
  color: var(--muted);
  font-weight: 600;
}

.progress {
  height: calc(var(--space) * 1.5);
  overflow: hidden;
  border-radius: 999px;
  background: var(--line);
}

.progress span {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: var(--blue);
  transition: width 0.4s ease;
}

.stage {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--s4);
}

.arrow {
  flex: none;
  display: grid;
  place-items: center;
  width: var(--s12);
  height: var(--s12);
  border: 2px solid var(--line);
  border-radius: 50%;
  background: transparent;
  color: var(--ink);
}

.arrow:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

@media (hover: hover) {
  .arrow:not(:disabled):hover {
    border-color: color-mix(in srgb, var(--ink) 35%, var(--line));
  }

  .tier:not(:disabled, :active):hover {
    box-shadow: var(--lift);
    transform: translateY(calc(var(--s1) * -1));
  }
}

.window {
  position: relative;
  flex: 0 1 calc(var(--s20) * 4);
  min-width: 0;
  overflow: hidden;
}

.slide {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s2);
  text-align: center;
}

.slide img {
  display: block;
  width: 100%;
  aspect-ratio: 1;
  object-fit: contain;
  user-select: none;
}

.done {
  justify-content: center;
  gap: var(--s3);
  aspect-ratio: 1;
}

.name {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--s2);
  font-family: var(--font-display);
  font-size: var(--text-page);
  font-weight: 800;
  line-height: 1.1;
  text-transform: uppercase;
}

.badge {
  padding: 0 var(--s2);
  border-radius: var(--s2);
  color: var(--bg);
  font-size: var(--text-section);
  line-height: 1.4;
}

.title {
  color: var(--muted);
  font-size: var(--text-small);
}

.slide-next-enter-active,
.slide-next-leave-active,
.slide-prev-enter-active,
.slide-prev-leave-active {
  transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.slide-next-leave-active,
.slide-prev-leave-active {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
}

.slide-next-enter-from,
.slide-prev-leave-to {
  transform: translateX(100%);
}

.slide-next-leave-to,
.slide-prev-enter-from {
  transform: translateX(-100%);
}

.tiers {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
}

.tier {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--s1);
  height: var(--s24);
  border: 0;
  background: var(--tint);
  color: var(--bg);
}

.tier:first-child {
  border-radius: var(--radius-small) 0 0 var(--radius-small);
}

.tier:last-child {
  border-radius: 0 var(--radius-small) var(--radius-small) 0;
}

.tier:not(:disabled):active {
  transform: none;
}

.tier:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

kbd {
  position: absolute;
  top: var(--s2);
  left: var(--s2);
  display: grid;
  place-items: center;
  min-width: var(--s5);
  height: var(--s5);
  padding: 0 var(--s1);
  border: 1px solid color-mix(in srgb, var(--bg) 40%, transparent);
  border-bottom-width: 3px;
  border-radius: var(--s1);
  background: color-mix(in srgb, #ffffff 40%, transparent);
  font-family: var(--font);
  font-size: var(--text-small);
  font-weight: 800;
  line-height: 1;
}

.rank {
  font-family: var(--font-display);
  font-size: calc(var(--text-section) * 1.8);
  font-weight: 800;
  line-height: 1;
}

.count {
  padding: 0 var(--s2);
  border-radius: 999px;
  background: color-mix(in srgb, var(--bg) 16%, transparent);
  font-size: var(--text-small);
  font-weight: 800;
}

@media (hover: none) {
  kbd {
    display: none;
  }
}

@media (max-width: 560px) {
  .stage {
    gap: var(--s2);
  }

  .arrow {
    width: var(--s11);
    height: var(--s11);
  }

  .tier {
    height: var(--s20);
  }

  .rank {
    font-size: var(--text-page);
  }
}

@media (prefers-reduced-motion: reduce) {
  .slide-next-enter-active,
  .slide-next-leave-active,
  .slide-prev-enter-active,
  .slide-prev-leave-active {
    transition: none;
  }
}
</style>
