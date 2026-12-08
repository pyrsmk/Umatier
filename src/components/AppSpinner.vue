<script setup>
defineProps({
  size: { type: String, default: 'var(--s10)' },
  inline: Boolean,
})
</script>

<template>
  <span class="spinner" :class="{ inline }" role="status" aria-label="Loading" :style="{ '--size': size }" />
</template>

<style scoped>
.spinner {
  display: block;
  width: var(--size);
  height: var(--size);
  margin: var(--s4) auto;
  border-radius: 50%;
  background: conic-gradient(var(--tier-SS), var(--tier-S), var(--tier-A), var(--tier-B), var(--tier-C), var(--tier-D), var(--tier-E), var(--tier-SS));
  mask: radial-gradient(farthest-side, transparent calc(100% - var(--s1)), #000 calc(100% - var(--s1)));
  animation: spin 0.9s linear infinite;
}

.inline {
  margin: 0;
}

@keyframes spin {
  to {
    transform: rotate(1turn);
  }
}

@media (prefers-reduced-motion: reduce) {
  .spinner {
    animation-duration: 3s;
  }
}
</style>
