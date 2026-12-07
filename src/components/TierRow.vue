<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import Sortable from 'sortablejs'
import AppIcon from './AppIcon.vue'
import RankBadge from './RankBadge.vue'
import UmaPortrait from './UmaPortrait.vue'

const props = defineProps({
  rank: { type: String, required: true },
  ids: { type: Array, required: true },
  scores: { type: Object, default: null },
  editable: Boolean,
})
const emit = defineEmits(['add', 'move', 'dragging'])

const tiles = ref(null)
let sortable = null

onMounted(() => {
  if (!props.editable) return
  sortable = Sortable.create(tiles.value, {
    group: 'tiers',
    draggable: '.tile',
    animation: 150,
    forceFallback: true,
    delay: 150,
    delayOnTouchOnly: true,
    scroll: true,
    scrollSensitivity: 96,
    bubbleScroll: true,
    onStart: () => emit('dragging', true),
    onEnd: ({ item, from, to, oldIndex }) => {
      emit('dragging', false)
      const beforeId = item.nextElementSibling?.dataset.id ?? null
      item.remove()
      from.insertBefore(item, from.children[oldIndex] ?? null)
      emit('move', { id: item.dataset.id, rank: to.dataset.rank, beforeId })
    },
  })
})

onBeforeUnmount(() => sortable?.destroy())
</script>

<template>
  <section class="row" :style="{ '--fill': `var(--tier-${rank})`, '--edge': `var(--tier-${rank}-edge)` }" :aria-label="`Tier ${rank}`">
    <RankBadge :rank="rank" />
    <div ref="tiles" class="tiles" :data-rank="rank">
      <UmaPortrait v-for="id in ids" :id="id" :key="id" class="tile" :data-id="id" :score="scores?.[id] ?? null" />
      <button v-if="editable" type="button" class="add" :aria-label="`Add umas to ${rank}`" @click="emit('add', rank)">
        <AppIcon name="plus" :size="18" />
      </button>
    </div>
  </section>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  gap: var(--s2);
  min-height: var(--s14);
  padding: var(--s1) var(--s2);
  border: 1px solid var(--edge);
  border-radius: var(--radius-small);
  background: var(--fill);
}

.row > :first-child {
  flex: none;
  width: var(--s10);
  object-fit: contain;
}

.tiles {
  flex: 1;
  min-width: 0;
  min-height: var(--s12);
  display: flex;
  flex-wrap: wrap;
  align-content: center;
  align-items: flex-start;
  gap: var(--s1);
  padding: var(--s1) 0;
}

.add {
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--tile);
  height: var(--tile);
  padding: 0;
  border: 2px dashed rgba(90, 95, 114, 0.5);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.55);
  color: var(--muted);
}

.tile {
  cursor: grab;
}

:global(.sortable-ghost) {
  opacity: 0.4;
}
</style>
