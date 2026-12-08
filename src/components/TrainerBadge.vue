<script setup>
import UmaPortrait from './UmaPortrait.vue'
import { profilePath } from '../links.js'

defineProps({ profile: { type: Object, required: true } })
</script>

<template>
  <RouterLink :to="profilePath(profile)" class="trainer">
    <UmaPortrait :id="profile.avatar" size="var(--avatar)" :tooltip="false" face />
    <span class="name">{{ profile.name }}</span>
  </RouterLink>
</template>

<style scoped>
.trainer {
  --avatar: var(--s20);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s2);
  color: var(--ink);
  text-decoration: none;
}

.trainer :deep(img) {
  border: 3px solid var(--blue);
}

.name {
  font-family: var(--font-display);
  font-size: var(--text-title);
  font-weight: 800;
  letter-spacing: 0.4px;
  line-height: 1;
  text-transform: uppercase;
}

@media (max-width: 560px) {
  .trainer {
    --avatar: var(--s14);
  }
}
</style>
