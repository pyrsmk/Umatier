<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import Sortable from 'sortablejs'
import AppIcon from './AppIcon.vue'
import TierRow from './TierRow.vue'
import { visibleIn } from '../catalog.js'
import { RANKS } from '../tiers.js'

const props = defineProps({
  list: { type: Object, required: true },
  tiers: { type: Object, required: true },
  scores: { type: Object, default: null },
  editable: Boolean,
})
const emit = defineEmits(['add', 'move'])

const dragging = ref(false)
const unrank = ref(null)
let sortable = null

onMounted(() => {
  if (props.editable) sortable = Sortable.create(unrank.value, { group: { name: 'tiers', pull: false, put: true } })
})

onBeforeUnmount(() => sortable?.destroy())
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
      @move="emit('move', $event)"
      @dragging="dragging = $event"
    />
    <div v-if="editable" ref="unrank" class="unrank" :class="{ shown: dragging }" data-rank="none">
      <AppIcon name="close" :size="18" />Drop here to unrank
    </div>
  </div>
</template>

<style scoped>
.board {
  display: flex;
  flex-direction: column;
  gap: var(--s2);
}

.unrank {
  position: fixed;
  right: 0;
  bottom: var(--s4);
  left: 0;
  z-index: 15;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--s2);
  max-width: calc(var(--column) - var(--s8));
  height: var(--s14);
  margin: 0 auto;
  border: 2px dashed var(--danger);
  border-radius: var(--radius-small);
  background: var(--card);
  color: var(--danger);
  box-shadow: var(--shadow);
  font-weight: 800;
  visibility: hidden;
}

.unrank.shown {
  visibility: visible;
}

.unrank :deep(.tile) {
  display: none;
}
</style>
