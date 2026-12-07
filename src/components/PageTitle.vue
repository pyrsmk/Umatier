<template>
  <div class="title">
    <h1><slot /></h1>
    <slot name="aside" />
  </div>
</template>

<style scoped>
.title {
  display: flex;
  align-items: center;
  gap: var(--s3);
}

h1 {
  flex: 1;
  min-width: 0;
}
</style>
