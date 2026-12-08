<script setup>
import { computed, ref } from 'vue'
import { faceOf, imageOf, labelOf } from '../catalog.js'

const props = defineProps({
  id: { type: String, required: true },
  size: { type: String, default: 'var(--tile)' },
  score: { type: Number, default: null },
  tooltip: { type: Boolean, default: true },
  face: Boolean,
  selected: Boolean,
})

const peeking = ref(false)
const label = computed(() => labelOf(props.id))
const src = computed(() => (props.face ? faceOf(props.id) : imageOf(props.id)))
let timer = null

function peek() {
  if (!props.tooltip) return
  peeking.value = true
  clearTimeout(timer)
  timer = setTimeout(() => (peeking.value = false), 1500)
}
</script>

<template>
  <span class="portrait" :class="{ tooltip, peeking, face, selected }" :data-label="label" :style="{ '--size': size }" @click="peek">
    <img :src="src" :alt="label" loading="lazy" draggable="false" />
    <span v-if="score !== null" class="score">{{ score.toFixed(1) }}</span>
    <slot />
  </span>
</template>

<style scoped>
.portrait {
  position: relative;
  display: inline-flex;
  flex: none;
}

img {
  display: block;
  width: var(--size);
  height: var(--size);
  border-radius: var(--radius-small);
  background: color-mix(in srgb, var(--tint, var(--muted)) 28%, var(--card));
  object-fit: contain;
  user-select: none;
}

.face img {
  border-radius: 50%;
  background: var(--card-2);
  object-fit: cover;
}

.selected img {
  outline: 2px solid var(--blue);
  outline-offset: -2px;
  background: color-mix(in srgb, var(--blue) 30%, var(--card));
}

.face.selected img {
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--blue) 35%, transparent);
}

.score {
  position: absolute;
  top: var(--s1);
  left: var(--s1);
  padding: 0 var(--s1);
  border-radius: var(--s1);
  background: var(--bg);
  color: var(--ink);
  font-family: var(--font-display);
  font-size: var(--text-small);
  font-weight: 800;
  line-height: 1.5;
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
  color: var(--bg);
  font-size: var(--text-small);
  font-weight: 800;
  white-space: nowrap;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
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
