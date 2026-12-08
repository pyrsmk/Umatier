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
  min-height: var(--s11);
  padding: 0 var(--s5);
  border-radius: 999px;
  font-family: var(--font-round);
  font-size: var(--text-body);
  font-weight: 800;
  text-decoration: none;
  white-space: nowrap;
}

.primary {
  border: 3px solid var(--blue);
  background: #ffffff;
  box-shadow: 0 0 0 3px #ffffff inset;
  color: var(--blue);
}

.ghost {
  border: 2px solid var(--line);
  background: transparent;
  color: var(--ink);
}

@media (hover: hover) {
  .button:not(:disabled):hover {
    box-shadow: var(--lift);
    transform: translateY(calc(var(--s1) * -0.5));
  }

  .primary:not(:disabled):hover {
    box-shadow:
      0 0 0 3px #ffffff inset,
      var(--lift);
    background: color-mix(in srgb, var(--blue) 14%, #ffffff);
  }

  .ghost:not(:disabled):hover {
    border-color: color-mix(in srgb, var(--ink) 35%, var(--line));
    background: var(--card-2);
  }
}

.button:not(:disabled):active {
  transform: scale(0.96);
}

.button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>
