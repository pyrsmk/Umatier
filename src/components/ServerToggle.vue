<script setup>
import { computed } from 'vue'
import { server } from '../server.js'

const OPTIONS = [
  { id: 'global', label: 'Global' },
  { id: 'jp', label: 'JP' },
]

const selected = computed(() => OPTIONS.findIndex((option) => option.id === server.value))
</script>

<template>
  <div class="toggle" role="group" aria-label="Server" :style="{ '--selected': selected, '--count': OPTIONS.length }">
    <button v-for="option in OPTIONS" :key="option.id" type="button" :aria-pressed="server === option.id" @click="server = option.id">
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
  background: rgba(255, 255, 255, 0.22);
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
  padding: 0 var(--s3);
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: #ffffff;
  font-size: var(--text-small);
  font-weight: 800;
  transition: color 0.25s ease;
}

button[aria-pressed='true'] {
  color: var(--blue);
}
</style>
