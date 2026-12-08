<template>
  <div class="title">
    <div class="text">
      <h1><slot /></h1>
      <p v-if="$slots.subtitle" class="kicker"><slot name="subtitle" /></p>
    </div>
    <div v-if="$slots.aside" class="aside"><slot name="aside" /></div>
  </div>
</template>

<style scoped>
.title {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--s3);
}

.text {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--s1);
}

.aside {
  flex: none;
  display: flex;
  align-items: center;
  gap: var(--s2);
}
</style>
