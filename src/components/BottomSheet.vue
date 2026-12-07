<script setup>
import AppIcon from './AppIcon.vue'

defineProps({
  open: Boolean,
  title: { type: String, required: true },
  centered: Boolean,
})
const emit = defineEmits(['close'])
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="overlay" :class="{ centered }" @click.self="emit('close')">
      <section class="sheet" role="dialog" aria-modal="true" :aria-label="title">
        <span v-if="!centered" class="handle" />
        <header>
          <h2>{{ title }}</h2>
          <button type="button" class="close" aria-label="Close" @click="emit('close')"><AppIcon name="close" :size="18" /></button>
        </header>
        <slot />
        <footer v-if="$slots.footer"><slot name="footer" /></footer>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 20;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: var(--dim);
}

.sheet {
  display: flex;
  flex-direction: column;
  gap: var(--s4);
  width: 100%;
  max-width: var(--column);
  max-height: 88dvh;
  padding: var(--s3) var(--s4) var(--s5);
  border-radius: var(--radius) var(--radius) 0 0;
  background: var(--surface);
  box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.25);
}

.centered {
  align-items: center;
  padding: var(--s4);
}

.centered .sheet {
  padding-top: var(--s5);
  border-radius: var(--radius);
}

.handle {
  align-self: center;
  width: var(--s11);
  height: var(--s1);
  border-radius: var(--s1);
  background: var(--muted);
  opacity: 0.4;
}

header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--s3);
}

h2 {
  font-size: var(--text-page);
}

.close {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--s11);
  height: var(--s11);
  border: 0;
  border-radius: 50%;
  background: var(--soft);
  color: var(--ink);
}

footer {
  display: flex;
  gap: var(--s3);
}
</style>
