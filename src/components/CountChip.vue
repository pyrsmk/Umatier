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
  padding: var(--s1) var(--s3);
  border-radius: 999px;
  background: var(--card-2);
  color: var(--ink);
  font-family: var(--font-display);
  font-size: var(--text-body);
  font-weight: 800;
  letter-spacing: 0.4px;
  text-decoration: none;
  white-space: nowrap;
}
</style>
