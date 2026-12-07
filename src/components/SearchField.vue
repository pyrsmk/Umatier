<script setup>
import AppIcon from './AppIcon.vue'
import TextField from './TextField.vue'

defineProps({ placeholder: { type: String, default: 'Search a list…' } })
const model = defineModel({ type: String, default: '' })
</script>

<template>
  <TextField v-model="model" type="search" :placeholder="placeholder">
    <template #before><AppIcon name="search" /></template>
    <template #after>
      <button v-if="model" type="button" class="clear" aria-label="Clear search" @click="model = ''">
        <AppIcon name="close" :size="18" />
      </button>
    </template>
  </TextField>
</template>

<style scoped>
.clear {
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--s10);
  height: var(--s10);
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--muted);
}
</style>
