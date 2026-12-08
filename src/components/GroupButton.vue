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
    <span class="label">{{ group.label }}</span>
    <span class="samples" :class="{ spread: group.id !== 'uniform' }">
      <UmaPortrait v-for="id in group.samples" :id="id" :key="id" size="var(--s16)" />
    </span>
    <span v-if="pressed" class="check"><AppIcon name="check" :size="12" /></span>
  </button>
</template>

<style scoped>
.group {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s1);
  padding: var(--s2) 0 0;
  border: 2px solid var(--line);
  border-radius: var(--radius-small);
  background: var(--card-2);
  color: var(--ink);
}

.group[aria-pressed='true'] {
  border-color: var(--blue);
  background: color-mix(in srgb, var(--blue) 18%, var(--card));
}

@media (hover: hover) {
  .group:not(:disabled, [aria-pressed='true']):hover {
    border-color: color-mix(in srgb, var(--ink) 35%, var(--line));
  }
}

.group:disabled {
  cursor: default;
  opacity: 0.35;
}

.samples {
  display: flex;
}

.samples > * + * {
  margin-left: calc(var(--s5) * -1);
}

.samples.spread {
  position: relative;
  align-self: stretch;
  height: var(--s16);
  overflow: hidden;
  border-radius: 0 0 calc(var(--radius-small) - 2px) calc(var(--radius-small) - 2px);
}

.samples.spread > * {
  position: absolute;
  bottom: 0;
  margin: 0;
}

.samples.spread > :first-child {
  left: 0;
}

.samples.spread > :nth-child(2) {
  left: 50%;
  z-index: 1;
  transform: translateX(-50%);
}

.samples.spread > :last-child {
  right: 0;
}

.samples :deep(img) {
  border-radius: 0;
  background: transparent;
}

.label {
  font-family: var(--font-display);
  font-size: var(--text-body);
  font-weight: 800;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  padding: 0 var(--s1);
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
