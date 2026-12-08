<script setup>
import { computed } from 'vue'

const props = defineProps({
  options: { type: Array, required: true },
  label: { type: String, required: true },
})
const model = defineModel({ required: true })

const selected = computed(() => props.options.findIndex((option) => option.value === model.value))
</script>

<template>
  <div class="toggle" role="group" :aria-label="label" :style="{ '--selected': selected, '--count': options.length }">
    <button v-for="option in options" :key="String(option.value)" type="button" :aria-pressed="model === option.value" @click="model = option.value">
      {{ option.label }}
    </button>
  </div>
</template>

<style scoped>
.toggle {
  position: relative;
  display: grid;
  grid-auto-columns: 1fr;
  grid-auto-flow: column;
  padding: var(--s1);
  border-radius: 999px;
  background: var(--deep);
}

.toggle::before {
  content: '';
  position: absolute;
  top: var(--s1);
  bottom: var(--s1);
  left: var(--s1);
  width: calc((100% - var(--s2)) / var(--count));
  border-radius: 999px;
  background: #ffffff;
  transform: translateX(calc(var(--selected) * 100%));
  transition: transform 0.25s ease;
}

button {
  position: relative;
  min-width: var(--s11);
  height: var(--s8);
  padding: 0 var(--s4);
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--ink);
  font-family: var(--font-round);
  font-size: var(--text-small);
  font-weight: 800;
  white-space: nowrap;
  transition: color 0.25s ease;
}

button[aria-pressed='true'] {
  color: var(--blue);
}
</style>
