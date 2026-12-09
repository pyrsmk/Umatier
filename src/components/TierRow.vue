<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import Sortable from 'sortablejs'
import AppIcon from './AppIcon.vue'
import UmaPortrait from './UmaPortrait.vue'
import { labelOf } from '../catalog.js'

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
    filter: '.remove',
    preventOnFilter: false,
    animation: 150,
    forceFallback: true,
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
  <section class="row" :style="{ '--tint': `var(--tier-${rank})` }" :aria-label="`Tier ${rank}`">
    <span class="label">{{ rank }}</span>
    <div ref="tiles" class="tiles" :class="{ editable }" :data-rank="rank">
      <UmaPortrait v-for="id in ids" :id="id" :key="id" class="tile" :data-id="id" :score="scores?.[id] ?? null" named>
        <button v-if="editable" type="button" class="remove" :aria-label="`Unrank ${labelOf(id)}`" @click.stop="emit('move', { id, rank: 'none', beforeId: null })">
          <AppIcon name="trash" :size="14" />
        </button>
      </UmaPortrait>
      <button v-if="editable" type="button" class="add" :aria-label="`Add umas to ${rank}`" @click="emit('add', rank)">
        <AppIcon name="plus" :size="26" />
      </button>
    </div>
  </section>
</template>

<style scoped>
.row {
  display: flex;
  min-width: 0;
  overflow: hidden;
  border-radius: var(--radius-small);
  background: var(--card);
}

.label {
  flex: none;
  display: grid;
  place-items: center;
  width: var(--tier-label);
  background: var(--tint);
  color: var(--bg);
  font-family: var(--font-display);
  font-size: var(--text-page);
  font-weight: 800;
}

.tiles {
  flex: 1;
  min-width: 0;
  min-height: calc(var(--tile) + var(--s4));
  display: flex;
  flex-wrap: wrap;
  align-content: flex-start;
  gap: var(--s2);
  padding: var(--s2);
}

.add {
  display: grid;
  place-items: center;
  width: var(--tile);
  height: var(--tile);
  padding: 0;
  border: 2px dashed color-mix(in srgb, var(--tint) 55%, var(--line));
  border-radius: var(--radius-small);
  background: transparent;
  color: var(--tint);
  opacity: 0.5;
  transition:
    background-color 0.15s ease,
    opacity 0.15s ease,
    transform 0.2s ease;
}

@media (hover: hover) {
  .add {
    opacity: 0;
  }

  .row:hover .add {
    opacity: 0.5;
  }

  .row .add:hover {
    background: color-mix(in srgb, var(--tint) 12%, transparent);
    opacity: 1;
  }
}

.row .add:focus-visible,
.row .add:active {
  opacity: 1;
}

.editable .tile {
  cursor: grab;
  touch-action: none;
}

.remove {
  position: absolute;
  top: var(--s1);
  right: var(--s1);
  display: grid;
  place-items: center;
  width: var(--s6);
  height: var(--s6);
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--bg);
  color: var(--danger);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s;
}

.tile:hover .remove,
.remove:focus-visible {
  opacity: 1;
  pointer-events: auto;
}

.tile.sortable-chosen .remove {
  display: none;
}

:global(.sortable-ghost) {
  opacity: 0.4;
}
</style>
