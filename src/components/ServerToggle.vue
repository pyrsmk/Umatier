<script setup>
import { server } from '../server.js'

const OPTIONS = [
  { id: 'global', label: 'Global' },
  { id: 'jp', label: 'JP' },
]
</script>

<template>
  <div class="toggle" role="group" aria-label="Server">
    <button v-for="option in OPTIONS" :key="option.id" type="button" :aria-pressed="server === option.id" @click="server = option.id">
      {{ option.label }}
    </button>
  </div>
</template>

<style scoped>
.toggle {
  display: flex;
  padding: var(--s1);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.22);
}

button {
  min-width: var(--s11);
  height: var(--s8);
  padding: 0 var(--s3);
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: #ffffff;
  font-size: var(--text-small);
  font-weight: 800;
}

button[aria-pressed='true'] {
  background: #ffffff;
  color: var(--blue);
}
</style>
