<script setup>
import AppIcon from './AppIcon.vue'
import { message } from '../toast.js'
</script>

<template>
  <div v-if="message" class="toast" role="status"><AppIcon name="check" :size="16" />{{ message }}</div>
</template>

<style scoped>
.toast {
  position: fixed;
  top: calc(var(--bar-height) + var(--s3));
  left: 50%;
  z-index: 30;
  display: flex;
  align-items: center;
  gap: var(--s2);
  padding: var(--s2) var(--s4);
  border-radius: 999px;
  background: var(--ink);
  color: var(--bg);
  font-weight: 800;
  white-space: nowrap;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  transform: translateX(-50%);
}
</style>
