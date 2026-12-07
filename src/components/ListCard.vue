<script setup>
import CountChip from './CountChip.vue'
import UmaPortrait from './UmaPortrait.vue'

defineProps({
  to: { type: [String, Object], required: true },
  title: { type: String, required: true },
  meta: { type: String, default: '' },
  previews: { type: Array, default: () => [] },
  count: { type: Number, default: null },
  badge: { type: String, default: '' },
})
</script>

<template>
  <RouterLink :to="to" class="card">
    <span class="previews">
      <UmaPortrait v-for="id in previews.slice(0, 3)" :id="id" :key="id" size="var(--s10)" :tooltip="false" />
    </span>
    <span class="text">
      <h3>{{ title }}</h3>
      <span class="meta">
        <span>{{ meta }}</span>
        <span v-if="badge" class="badge">{{ badge }}</span>
      </span>
    </span>
    <CountChip v-if="count !== null" :count="count" />
  </RouterLink>
</template>

<style scoped>
.card {
  display: flex;
  align-items: center;
  gap: var(--s3);
  padding: var(--s3);
  border-radius: var(--radius);
  background: var(--surface);
  box-shadow: var(--shadow);
  color: var(--ink);
  text-decoration: none;
}

.previews {
  flex: none;
  display: flex;
}

.previews > * + * {
  margin-left: calc(var(--s3) * -1);
}

.text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--s1);
}

h3 {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.meta {
  display: flex;
  align-items: center;
  gap: var(--s2);
  font-size: var(--text-small);
  color: var(--muted);
}

.meta > :first-child {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.badge {
  flex: none;
  padding: 0 var(--s2);
  border-radius: 999px;
  background: var(--soft);
  color: var(--pink-strong);
  font-weight: 800;
}

.card :deep(.chip) {
  background: var(--soft);
}
</style>
