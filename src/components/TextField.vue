<script setup>
defineProps({
  placeholder: { type: String, default: '' },
  type: { type: String, default: 'text' },
})
const model = defineModel({ type: String, default: '' })
</script>

<template>
  <label class="field">
    <slot name="before" />
    <input v-model="model" :type="type" :placeholder="placeholder" :aria-label="placeholder" />
    <slot name="after" />
  </label>
</template>

<style scoped>
.field {
  display: flex;
  align-items: center;
  gap: var(--s3);
  min-height: var(--s12);
  padding: 0 var(--s3) 0 var(--s4);
  border: 2px solid var(--field-line);
  border-radius: var(--radius-small);
  background: var(--surface);
  color: var(--muted);
}

input {
  flex: 1;
  min-width: 0;
  height: var(--s11);
  padding: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--ink);
  font-size: var(--text-card);
  font-weight: 700;
}

input::-webkit-search-cancel-button {
  appearance: none;
}

input::placeholder {
  color: var(--muted);
  font-weight: 500;
}
</style>
