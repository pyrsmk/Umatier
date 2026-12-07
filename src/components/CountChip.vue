<script setup>
import AppIcon from './AppIcon.vue'
import { count as format } from '../format.js'

defineProps({
  count: { type: Number, required: true },
  to: { type: [String, Object], default: null },
})
</script>

<template>
  <component :is="to ? 'RouterLink' : 'span'" :to="to" class="chip" :aria-label="`${format(count)} trainers`">
    <AppIcon name="user" :size="14" />{{ format(count) }}
  </component>
</template>

<style scoped>
.chip {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: var(--s1);
  padding: var(--s1) var(--s2);
  border-radius: 999px;
  background: var(--surface);
  color: var(--blue);
  font-size: var(--text-small);
  font-weight: 800;
  text-decoration: none;
}
</style>
