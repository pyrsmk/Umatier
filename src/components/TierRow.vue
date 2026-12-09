<script setup>
import AppIcon from './AppIcon.vue'
import UmaPortrait from './UmaPortrait.vue'
import { labelOf } from '../catalog.js'

defineProps({
  rank: { type: String, required: true },
  ids: { type: Array, required: true },
  scores: { type: Object, default: null },
  editable: Boolean,
})
const emit = defineEmits(['add', 'pick'])
</script>

<template>
  <section class="row" :style="{ '--tint': `var(--tier-${rank})` }" :aria-label="`Tier ${rank}`">
    <span class="label">{{ rank }}</span>
    <div class="tiles">
      <template v-for="id in ids" :key="id">
        <button v-if="editable" type="button" class="tile" :aria-label="`Change the rank of ${labelOf(id)}`" @click="emit('pick', id)">
          <UmaPortrait :id="id" named />
        </button>
        <UmaPortrait v-else :id="id" :score="scores?.[id] ?? null" named />
      </template>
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

.tile {
  display: inline-flex;
  padding: 0;
  border: 0;
  border-radius: var(--radius-small);
  background: transparent;
}

@media (hover: hover) {
  .tile:not(:active):hover {
    box-shadow: var(--lift);
    transform: translateY(calc(var(--s1) * -0.5));
  }
}
</style>
