<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import { activeRequests } from '../loading.js'

const progress = ref(0)
const visible = ref(false)
let ticker = null
let hider = null

function start() {
  clearTimeout(hider)
  if (!visible.value) progress.value = 0
  visible.value = true
  clearInterval(ticker)
  ticker = setInterval(() => (progress.value += (90 - progress.value) * 0.1), 100)
}

function finish() {
  clearInterval(ticker)
  progress.value = 100
  hider = setTimeout(() => (visible.value = false), 400)
}

watch(activeRequests, (count, previous) => {
  if (count > 0 && !previous) start()
  if (count === 0 && previous) finish()
})

onBeforeUnmount(() => {
  clearInterval(ticker)
  clearTimeout(hider)
})
</script>

<template>
  <div class="bar" :class="{ visible }" :style="{ '--progress': progress / 100 }" aria-hidden="true" />
</template>

<style scoped>
.bar {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 50;
  width: 100%;
  height: var(--s1);
  background: linear-gradient(90deg, var(--tier-SS), var(--tier-S), var(--tier-A), var(--tier-B), var(--tier-C), var(--tier-D), var(--tier-E));
  opacity: 0;
  pointer-events: none;
  transform: scaleX(var(--progress));
  transform-origin: left;
  transition:
    transform 0.2s ease,
    opacity 0.4s ease;
}

.visible {
  opacity: 1;
}
</style>
