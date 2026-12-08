<script setup>
import AppButton from './AppButton.vue'
import AppIcon from './AppIcon.vue'

defineProps({ count: { type: Number, required: true } })
const emit = defineEmits(['start'])
</script>

<template>
  <section class="banner">
    <span class="icon"><AppIcon name="bolt" :size="22" /></span>
    <strong class="text">{{ count }} {{ count === 1 ? 'uma' : 'umas' }} still unranked</strong>
    <AppButton @click="emit('start')">Quick rank</AppButton>
  </section>
</template>

<style scoped>
.banner {
  display: flex;
  align-items: center;
  gap: var(--s4);
  padding: var(--s3) var(--s4);
  border: 2px dashed var(--blue-light);
  border-radius: var(--radius-small);
  background: var(--card);
}

.icon {
  flex: none;
  display: grid;
  place-items: center;
  width: var(--s11);
  height: var(--s11);
  border-radius: 50%;
  background: var(--card-2);
  color: var(--tier-SS);
}

.text {
  flex: 1;
  font-size: var(--text-card);
}
</style>
