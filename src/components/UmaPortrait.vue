<script setup>
import { computed } from 'vue'
import { faceOf, imageOf, labelOf } from '../catalog.js'

const props = defineProps({
  id: { type: String, required: true },
  size: { type: String, default: 'var(--tile)' },
  score: { type: Number, default: null },
  face: Boolean,
  selected: Boolean,
  named: Boolean,
})

const label = computed(() => (props.named ? labelOf(props.id) : ''))
const src = computed(() => (props.face ? faceOf(props.id) : imageOf(props.id)))
</script>

<template>
  <span class="portrait" :class="{ face, selected }" :style="{ '--size': size }">
    <img :src="src" :alt="label" :title="label || undefined" loading="lazy" draggable="false" />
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
</style>
