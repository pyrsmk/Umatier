<script setup>
import AppIcon from './AppIcon.vue'
import { online } from '../network.js'
</script>

<template>
  <div v-if="!online" class="banner" role="status">
    <AppIcon name="offline" :size="24" />
    <span>
      <strong>You’re offline</strong>
      Your edits stay on this device and sync as soon as you’re back.
    </span>
  </div>
</template>

<style scoped>
.banner {
  display: flex;
  align-items: center;
  gap: var(--s3);
  padding: var(--s3) var(--s4);
  border-bottom: 1px solid color-mix(in srgb, var(--warn) 40%, transparent);
  background: color-mix(in srgb, var(--warn) 14%, var(--bg));
  color: var(--ink);
  font-size: var(--text-small);
}

strong {
  display: block;
  font-size: var(--text-body);
}
</style>
