<script setup>
defineProps({ big: Boolean })
</script>

<template>
  <RouterLink to="/" class="logo" :class="{ big }" aria-label="Umatier home">
    <span>Uma</span><span class="accent">tier</span>
  </RouterLink>
</template>

<style scoped>
.logo {
  font-family: var(--font-logo);
  font-size: var(--text-page);
  font-weight: 900;
  font-style: italic;
  letter-spacing: -0.5px;
  line-height: 1;
  color: #ffffff;
  text-decoration: none;
  text-shadow: 2px 2px 0 var(--pink);
  white-space: nowrap;
}

.accent {
  color: var(--yellow);
}

.big {
  font-size: var(--s14);
  color: var(--blue);
  text-shadow: 3px 3px 0 var(--pink);
}

.big .accent {
  color: var(--pink-strong);
}
</style>
