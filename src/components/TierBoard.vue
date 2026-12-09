<script setup>
import TierRow from './TierRow.vue'
import { visibleIn } from '../catalog.js'
import { RANKS } from '../tiers.js'

defineProps({
  list: { type: Object, required: true },
  tiers: { type: Object, required: true },
  scores: { type: Object, default: null },
  editable: Boolean,
})
const emit = defineEmits(['add', 'pick'])
</script>

<template>
  <div class="board">
    <TierRow
      v-for="rank in RANKS"
      :key="rank"
      :rank="rank"
      :ids="visibleIn(list, tiers[rank] ?? [])"
      :scores="scores"
      :editable="editable"
      @add="emit('add', $event)"
      @pick="emit('pick', $event)"
    />
  </div>
</template>

<style scoped>
.board {
  display: flex;
  flex-direction: column;
  gap: var(--s2);
}
</style>
