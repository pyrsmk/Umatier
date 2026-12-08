<script setup>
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
</template>

<style scoped>
.edge {
  stroke: var(--logo-edge);
}
</style>
