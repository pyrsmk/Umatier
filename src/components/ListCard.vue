<script setup>
import AppIcon from './AppIcon.vue'
import CountChip from './CountChip.vue'
import UmaPortrait from './UmaPortrait.vue'
import { RANKS } from '../tiers.js'

defineProps({
  to: { type: [String, Object], required: true },
  title: { type: String, required: true },
  meta: { type: String, default: '' },
  metaIcon: { type: String, default: '' },
  previews: { type: Array, default: () => [] },
  count: { type: Number, default: null },
  badge: { type: String, default: '' },
})
</script>

<template>
  <RouterLink :to="to" class="card">
    <span class="previews">
      <UmaPortrait
        v-for="(id, index) in previews.slice(0, 3)"
        :id="id"
        :key="id"
        size="var(--preview)"
        :tooltip="false"
        :style="{ '--tint': `var(--tier-${RANKS[index]})` }"
      />
    </span>
    <span class="text">
      <h3>{{ title }}</h3>
      <span class="meta">
        <span class="label"><AppIcon v-if="metaIcon" :name="metaIcon" :size="14" />{{ meta }}</span>
        <span v-if="badge" class="badge">{{ badge }}</span>
      </span>
    </span>
    <CountChip v-if="count !== null" :count="count" />
  </RouterLink>
</template>

<style scoped>
.card {
  --preview: var(--s16);
  display: flex;
  align-items: center;
  gap: var(--s3);
  min-width: 0;
  padding: var(--s2) var(--s3) var(--s2) var(--s2);
  border-radius: var(--radius-small);
  background: var(--card);
  color: var(--ink);
  text-decoration: none;
}

.previews {
  flex: none;
  display: flex;
  gap: var(--s1);
}

.previews :deep(img) {
  border-radius: var(--s2);
}

.text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--s1);
}

h3 {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s2);
  font-size: var(--text-small);
  color: var(--muted);
}

.label {
  display: inline-flex;
  align-items: center;
  gap: var(--s1);
}

.badge {
  flex: none;
  padding: 0 var(--s2);
  border-radius: 999px;
  background: color-mix(in srgb, var(--warn) 18%, transparent);
  color: var(--warn);
  font-weight: 800;
}

@media (max-width: 560px) {
  .card {
    --preview: var(--s12);
  }
}
</style>
