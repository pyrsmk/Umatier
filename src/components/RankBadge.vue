<script setup>
defineProps({ rank: { type: String, required: true } })
</script>

<template>
  <img class="badge" :src="`/ranks/${rank}.png`" :alt="rank" />
</template>

<style scoped>
.badge {
  display: block;
  width: auto;
  height: var(--s8);
}
</style>
