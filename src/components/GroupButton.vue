<script setup>
import AppIcon from './AppIcon.vue'
import UmaPortrait from './UmaPortrait.vue'

defineProps({
  group: { type: Object, required: true },
  pressed: Boolean,
  disabled: Boolean,
})
const emit = defineEmits(['toggle'])
</script>

<template>
  <button type="button" class="group" :aria-pressed="pressed" :disabled="disabled" @click="emit('toggle')">
    <span class="samples">
      <UmaPortrait v-for="id in group.samples" :id="id" :key="id" size="var(--s16)" :tooltip="false" />
    </span>
    <span class="label">{{ group.label }}</span>
    <span v-if="pressed" class="check"><AppIcon name="check" :size="12" /></span>
  </button>
</template>

<style scoped>
.group {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s2);
  padding: var(--s2) var(--s1);
  border: 2px solid var(--line);
  border-radius: var(--radius-small);
  background: var(--pale);
}

.group[aria-pressed='true'] {
  border-color: var(--blue);
  background: var(--soft);
}

.group:disabled {
  cursor: default;
  opacity: 0.4;
}

.samples {
  display: flex;
}

.samples > * + * {
  margin-left: calc(var(--s8) * -1);
}

.label {
  font-size: var(--text-small);
  font-weight: 800;
  white-space: nowrap;
}

.check {
  position: absolute;
  top: calc(var(--s2) * -1);
  right: calc(var(--s2) * -1);
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--s5);
  height: var(--s5);
  border-radius: 50%;
  background: var(--blue);
  color: #ffffff;
}
</style>
