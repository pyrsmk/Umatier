<script setup>
defineProps({ big: Boolean })

const SHOE = 'M150 112 V272 A106 106 0 0 0 362 272 V112'
const LENGTH = 320 + Math.PI * 106
const TIERS = ['SS', 'S', 'A', 'B', 'C', 'D', 'E']
const STEP = LENGTH / TIERS.length
const NAILS = [
  [150, 150],
  [150, 226],
  [362, 150],
  [362, 226],
]
</script>

<template>
  <RouterLink to="/" class="logo" :class="{ big }" aria-label="Umatier home">
    <svg viewBox="40 40 432 432" aria-hidden="true">
      <g transform="translate(256 256) scale(1.2) translate(-256 -274)" fill="none">
        <path :d="SHOE" class="edge" stroke-width="116" />
        <path
          v-for="(rank, index) in TIERS"
          :key="rank"
          :d="SHOE"
          stroke-width="92"
          :stroke="`var(--tier-${rank})`"
          :stroke-dasharray="`${STEP + 1} ${LENGTH}`"
          :stroke-dashoffset="-STEP * index"
        />
        <circle v-for="[x, y] in NAILS" :key="`${x}-${y}`" :cx="x" :cy="y" r="10" fill="#ffffff" />
      </g>
    </svg>
    <span>Umatier</span>
  </RouterLink>
</template>

<style scoped>
.logo {
  display: inline-flex;
  align-items: center;
  gap: var(--s2);
  font-family: var(--font-logo);
  font-size: var(--text-section);
  font-weight: 900;
  font-style: italic;
  letter-spacing: -0.5px;
  line-height: 1;
  color: #ffffff;
  text-decoration: none;
  white-space: nowrap;
}

svg {
  flex: none;
  width: var(--s7);
  height: var(--s7);
}

.edge {
  stroke: var(--logo-edge);
}

.big {
  gap: var(--s3);
  font-size: var(--text-hero);
}

.big svg {
  width: var(--s16);
  height: var(--s16);
}
</style>
