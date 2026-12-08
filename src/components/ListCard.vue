<script setup>
import AppIcon from './AppIcon.vue'
import CountChip from './CountChip.vue'
import { computed } from 'vue'
import UmaPortrait from './UmaPortrait.vue'
import { spreadOf } from '../catalog.js'
import { RANKS } from '../tiers.js'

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

const shown = computed(() => props.previews.slice(0, 3))
const positionOf = computed(() => Object.fromEntries(spreadOf(shown.value).map((id, index) => [id, POSITIONS[index]])))
</script>

<template>
  <RouterLink :to="to" class="card">
    <span class="previews">
      <UmaPortrait
        v-for="(id, index) in shown"
        :id="id"
        :key="id"
        :class="positionOf[id]"
        size="var(--preview)"
        :tooltip="false"
        :style="{ '--tint': `var(--tier-${RANKS[index]})` }"
      />
    </span>
    <span class="text">
      <span class="heading">
        <h3>{{ title }}</h3>
        <CountChip v-if="count !== null" :count="count" class="count" />
      </span>
      <span class="meta">
        <span class="label"><AppIcon v-if="metaIcon" :name="metaIcon" :size="14" />{{ meta }}</span>
        <span v-if="badge" class="badge">{{ badge }}</span>
      </span>
    </span>
  </RouterLink>
</template>

<style scoped>
.card {
  --preview: var(--s16);
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  grid-template-areas:
    'previews heading count'
    'previews meta count';
  align-items: center;
  gap: var(--s1) var(--s3);
  min-width: 0;
  padding: var(--s2) var(--s3) var(--s2) var(--s2);
  border-radius: var(--radius-small);
  background: var(--card);
  color: var(--ink);
  text-decoration: none;
}

.previews {
  grid-area: previews;
  display: flex;
  gap: var(--s1);
}

.previews :deep(img) {
  border-radius: var(--s2);
}

.text,
.heading {
  display: contents;
}

h3 {
  grid-area: heading;
  align-self: end;
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.count {
  grid-area: count;
}

.meta {
  grid-area: meta;
  align-self: start;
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
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas:
      'heading previews'
      'meta previews';
    overflow: hidden;
    padding: var(--s2) 0 0 var(--s3);
  }

  .heading {
    grid-area: heading;
    align-self: end;
    display: flex;
    align-items: center;
    gap: var(--s2);
    min-width: 0;
  }

  .meta {
    margin-bottom: var(--s2);
  }

  .previews {
    position: relative;
    align-self: end;
    width: calc(var(--preview) * 2);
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
}
</style>
