<script setup>
defineProps({
  to: { type: [String, Object], default: null },
  variant: { type: String, default: 'primary' },
  type: { type: String, default: 'button' },
  disabled: Boolean,
})
</script>

<template>
  <RouterLink v-if="to" :to="to" class="button" :class="variant"><slot /></RouterLink>
  <button v-else :type="type" class="button" :class="variant" :disabled="disabled"><slot /></button>
</template>

<style scoped>
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--s2);
  min-height: var(--s12);
  padding: 0 var(--s5);
  border: 0;
  border-radius: 999px;
  font-size: var(--text-card);
  font-weight: 900;
  text-decoration: none;
  white-space: nowrap;
}

.primary {
  background: var(--button);
  color: #ffffff;
}

.ghost {
  border: 2px solid var(--muted);
  background: transparent;
  color: var(--ink);
}

.button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>
