<script setup>
import { computed, ref } from 'vue'
import { imageOf, labelOf } from '../catalog.js'

const props = defineProps({
  id: { type: String, required: true },
  size: { type: String, default: 'var(--tile)' },
  score: { type: Number, default: null },
  tooltip: { type: Boolean, default: true },
  selected: Boolean,
})

const peeking = ref(false)
const label = computed(() => labelOf(props.id))
let timer = null

function peek() {
  if (!props.tooltip) return
  peeking.value = true
  clearTimeout(timer)
  timer = setTimeout(() => (peeking.value = false), 1500)
}
</script>

<template>
  <span class="portrait" :class="{ tooltip, peeking, selected }" :data-label="label" :style="{ '--size': size }" @click="peek">
    <img :src="imageOf(id)" :alt="label" loading="lazy" draggable="false" />
    <span v-if="score !== null" class="score">{{ score.toFixed(1) }}</span>
  </span>
</template>

<style scoped>
.portrait {
  position: relative;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s1);
}

img {
  display: block;
  width: var(--size);
  height: var(--size);
  border: 2px solid #ffffff;
  border-radius: 50%;
  background: #ffffff;
  object-fit: cover;
  user-select: none;
}

.selected img {
  border: 3px solid var(--blue);
  box-shadow: 0 0 0 3px var(--soft);
}

.score {
  font-size: 10px;
  font-weight: 800;
  line-height: 1;
  color: var(--muted);
}

.tooltip::after {
  content: attr(data-label);
  position: absolute;
  bottom: calc(100% + var(--s2));
  left: 50%;
  z-index: 3;
  padding: var(--s1) var(--s2);
  border-radius: var(--s2);
  background: var(--ink);
  color: #ffffff;
  font-size: var(--text-small);
  font-weight: 800;
  white-space: nowrap;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
  opacity: 0;
  pointer-events: none;
  transform: translateX(-50%);
  transition: opacity 0.15s;
}

.tooltip.peeking::after {
  opacity: 1;
}

@media (hover: hover) {
  .tooltip:hover::after {
    opacity: 1;
  }
}
</style>
