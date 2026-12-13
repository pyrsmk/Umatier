<script setup>
import AppIcon from './AppIcon.vue'

defineProps({
  open: Boolean,
  title: { type: String, default: '' },
  closeButton: { type: Boolean, default: true },
  centered: Boolean,
})
const emit = defineEmits(['close'])
</script>

<template>
  <Teleport to="#sheets">
    <Transition name="fade">
      <div v-if="open" class="overlay" :class="{ centered }" @click.self="emit('close')">
        <section class="sheet" role="dialog" aria-modal="true" :aria-label="title || undefined">
          <span v-if="!centered" class="handle" />
          <header v-if="title || closeButton || $slots.aside">
            <h2>{{ title }}</h2>
            <slot name="aside" />
            <button v-if="closeButton" type="button" class="close" aria-label="Close" @click="emit('close')"><AppIcon name="close" :size="18" /></button>
          </header>
          <slot />
          <footer v-if="$slots.footer"><slot name="footer" /></footer>
        </section>
      </div>
    </Transition>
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
  max-width: var(--sheet);
  max-height: 88dvh;
  padding: var(--s3) var(--s4) var(--s5);
  border-radius: var(--radius) var(--radius) 0 0;
  background: var(--card);
  box-shadow: var(--shadow);
}

.centered {
  align-items: center;
  padding: var(--s4);
}

.centered .sheet {
  max-width: calc(var(--s24) * 7.5);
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
  flex: 1;
  font-size: var(--text-page);
  line-height: 1;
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
  background: var(--card-2);
  color: var(--ink);
}

@media (hover: hover) {
  .close:hover {
    background: color-mix(in srgb, var(--ink) 12%, var(--card-2));
  }
}

footer {
  display: flex;
  gap: var(--s3);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
