<script setup>
import { onBeforeUnmount, onMounted } from 'vue'
import { visibleIn } from '../catalog.js'
import { RANKS } from '../tiers.js'

const props = defineProps({
  list: { type: Object, required: true },
  tiers: { type: Object, required: true },
  current: { type: String, default: null },
  disabled: Boolean,
})
const emit = defineEmits(['pick'])

function onKey(event) {
  if (props.disabled || event.metaKey || event.ctrlKey || event.altKey) return
  const picked = RANKS[Number(event.key) - 1]
  if (picked) emit('pick', picked)
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="tiers">
    <button
      v-for="(tier, at) in RANKS"
      :key="tier"
      type="button"
      class="tier"
      :class="{ current: tier === current }"
      :style="{ '--tint': `var(--tier-${tier})` }"
      :aria-label="`Rank ${tier}`"
      :aria-pressed="current ? tier === current : undefined"
      :disabled="disabled"
      @click="emit('pick', tier)"
    >
      <kbd>{{ at + 1 }}</kbd>
      <span class="rank">{{ tier }}</span>
      <span class="count">{{ visibleIn(list, tiers[tier] ?? []).length }}</span>
    </button>
  </div>
</template>

<style scoped>
.tiers {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
}

.tier {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--s1);
  height: var(--s24);
  border: 0;
  background: var(--tint);
  color: var(--bg);
}

.tier:first-child {
  border-radius: var(--radius-small) 0 0 var(--radius-small);
}

.tier:last-child {
  border-radius: 0 var(--radius-small) var(--radius-small) 0;
}

.tier.current {
  box-shadow: inset 0 0 0 var(--s1) var(--bg);
}

@media (hover: hover) {
  .tier:not(:disabled, :active):hover {
    box-shadow: var(--lift);
    transform: translateY(calc(var(--s1) * -1));
  }

  .tier.current:not(:disabled, :active):hover {
    box-shadow:
      inset 0 0 0 var(--s1) var(--bg),
      var(--lift);
  }
}

.tier:not(:disabled):active {
  transform: none;
}

.tier:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

kbd {
  position: absolute;
  top: var(--s2);
  left: var(--s2);
  display: grid;
  place-items: center;
  min-width: var(--s5);
  height: var(--s5);
  padding: 0 var(--s1);
  border: 1px solid color-mix(in srgb, var(--bg) 40%, transparent);
  border-bottom-width: 3px;
  border-radius: var(--s1);
  background: color-mix(in srgb, #ffffff 40%, transparent);
  font-family: var(--font);
  font-size: var(--text-small);
  font-weight: 800;
  line-height: 1;
}

.rank {
  font-family: var(--font-display);
  font-size: calc(var(--text-section) * 1.8);
  font-weight: 800;
  line-height: 1;
}

.count {
  padding: 0 var(--s2);
  border-radius: 999px;
  background: color-mix(in srgb, var(--bg) 16%, transparent);
  font-size: var(--text-small);
  font-weight: 800;
}

@media (hover: none) {
  kbd {
    display: none;
  }
}

@media (max-width: 560px) {
  .tier {
    height: var(--s20);
  }

  .rank {
    font-size: var(--text-page);
  }
}
</style>
