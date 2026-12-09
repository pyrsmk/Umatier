<script setup>
import LogoMark from './LogoMark.vue'

defineProps({ big: Boolean, plain: Boolean })
</script>

<template>
  <span v-if="plain" class="logo" :class="{ big }">
    <LogoMark />
    <span>Umatier</span>
  </span>
  <RouterLink v-else to="/" class="logo" :class="{ big }" aria-label="Umatier home">
    <LogoMark />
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

.big {
  gap: var(--s3);
  font-size: var(--text-hero);
}

.big svg {
  width: var(--s16);
  height: var(--s16);
}
</style>
