<script setup>
import { onMounted, ref } from 'vue'

const props = defineProps({
  placeholder: { type: String, default: '' },
  type: { type: String, default: 'text' },
  disabled: Boolean,
  autofocus: Boolean,
})
const model = defineModel({ type: String, default: '' })
const input = ref(null)

onMounted(() => props.autofocus && input.value.focus())

defineExpose({
  focus: () => input.value?.focus(),
  focused: () => document.activeElement === input.value,
})
</script>

<template>
  <label class="field">
    <slot name="before" />
    <input ref="input" v-model="model" :type="type" :placeholder="placeholder" :aria-label="placeholder" :disabled="disabled" />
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
  border: 2px solid var(--line);
  border-radius: var(--radius-small);
  background: var(--card);
  color: var(--muted);
}

.field:focus-within {
  border-color: var(--blue);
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
  font-weight: 600;
}

input:disabled {
  color: var(--muted);
}

input::-webkit-search-cancel-button {
  appearance: none;
}

input::placeholder {
  color: var(--muted);
  font-weight: 400;
}
</style>
