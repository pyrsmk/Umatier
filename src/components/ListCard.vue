<script setup>
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'
import CountChip from './CountChip.vue'
import UmaPortrait from './UmaPortrait.vue'
import { spreadOf } from '../catalog.js'

const POSITIONS = ['left', 'middle', 'right']

const props = defineProps({
  to: { type: [String, Object], required: true },
  title: { type: String, required: true },
  meta: { type: String, default: '' },
  metaIcon: { type: String, default: '' },
  previews: { type: Array, default: () => [] },
  count: { type: Number, default: null },
  badge: { type: String, default: '' },
})

const placed = computed(() =>
  spreadOf(props.previews.slice(0, 3))
    .map((id, index) => ({ id, position: POSITIONS[index] }))
    .filter(({ id }) => id),
)
</script>

<template>
  <RouterLink :to="to" class="card">
    <span class="text">
      <span class="heading">
        <h3>{{ title }}</h3>
        <CountChip v-if="count !== null" :count="count" />
      </span>
      <span class="meta">
        <span class="label"><AppIcon v-if="metaIcon" :name="metaIcon" :size="14" />{{ meta }}</span>
        <span v-if="badge" class="badge">{{ badge }}</span>
      </span>
    </span>
    <span class="previews">
      <UmaPortrait v-for="{ id, position } in placed" :id="id" :key="id" :class="position" size="var(--preview)" />
    </span>
  </RouterLink>
</template>

<style scoped>
.card {
  --preview: var(--s24);
  display: flex;
  gap: var(--s3);
  min-width: 0;
  overflow: hidden;
  padding: var(--s3) 0 0 var(--s4);
  border-radius: var(--radius-small);
  background: var(--card);
  color: var(--ink);
  text-decoration: none;
  transition:
    box-shadow 0.25s ease,
    transform 0.25s ease;
}

@media (hover: hover) {
  .card:hover {
    box-shadow: var(--lift);
    transform: translateY(calc(var(--s1) * -0.5));
  }
}

.text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--s1);
  padding-bottom: var(--s3);
}

.heading {
  display: flex;
  align-items: center;
  gap: var(--s2);
  min-width: 0;
}

h3 {
  display: -webkit-box;
  min-width: 0;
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

.previews {
  flex: none;
  position: relative;
  align-self: flex-end;
  width: calc(var(--preview) * 2 + var(--s6));
  height: var(--preview);
}

.previews > * {
  position: absolute;
  bottom: 0;
}

.previews > .left {
  left: 0;
}

.previews > .middle {
  left: 50%;
  z-index: 1;
  transform: translateX(-50%);
}

.previews > .right {
  right: 0;
}

.previews :deep(img) {
  border-radius: 0;
  background: transparent;
}

@media (max-width: 560px) {
  .card {
    --preview: var(--s16);
    padding: var(--s2) 0 0 var(--s3);
  }

  .text {
    padding-bottom: var(--s2);
  }

  .previews {
    width: calc(var(--preview) * 2);
  }
}
</style>
