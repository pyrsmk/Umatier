<script setup>
import { computed } from 'vue'
import AppButton from './AppButton.vue'
import AppIcon from './AppIcon.vue'
import BottomSheet from './BottomSheet.vue'
import RankButtons from './RankButtons.vue'
import { imageOf, nameOf, titleOf } from '../catalog.js'
import { RANKS } from '../tiers.js'

const props = defineProps({
  id: { type: String, default: '' },
  list: { type: Object, required: true },
  tiers: { type: Object, required: true },
})
const emit = defineEmits(['close', 'rank'])

const current = computed(() => RANKS.find((rank) => props.tiers[rank]?.includes(props.id)) ?? null)

function pick(rank) {
  if (rank !== current.value) emit('rank', props.id, rank)
  emit('close')
}
</script>

<template>
  <BottomSheet :open="Boolean(id)" :close-button="false" centered @close="emit('close')">
    <div v-if="id" class="uma">
      <img :src="imageOf(id)" :alt="nameOf(id)" draggable="false" />
      <p class="name">{{ nameOf(id) }}</p>
      <p v-if="titleOf(id)" class="title">{{ titleOf(id) }}</p>
    </div>
    <RankButtons :list="list" :tiers="tiers" :current="current" @pick="pick" />
    <AppButton variant="ghost" class="unrank" @click="pick(null)"><AppIcon name="trash" :size="16" />Unrank</AppButton>
  </BottomSheet>
</template>

<style scoped>
.uma {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s2);
  text-align: center;
}

.uma img {
  display: block;
  width: 100%;
  max-width: calc(var(--s20) * 4);
  aspect-ratio: 1;
  object-fit: contain;
  user-select: none;
}

.name {
  font-family: var(--font-display);
  font-size: var(--text-page);
  font-weight: 800;
  line-height: 1.1;
  text-transform: uppercase;
}

.title {
  color: var(--muted);
  font-size: var(--text-small);
}

.unrank {
  align-self: center;
  color: var(--danger);
}
</style>
