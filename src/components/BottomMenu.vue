<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from './AppIcon.vue'
import { me } from '../me.js'

const route = useRoute()

const items = computed(() => [
  { id: 'home', label: 'Lists', icon: 'home', to: '/' },
  { id: 'search', label: 'Search', icon: 'search', to: '/search' },
  { id: 'lists', label: 'My lists', icon: 'lists', to: '/me' },
  { id: 'profile', label: 'Profile', icon: 'user', to: me.profile ? `/u/${me.profile.id}` : '/signin' },
])
</script>

<template>
  <nav class="menu" aria-label="Main">
    <RouterLink v-for="item in items" :key="item.id" :to="item.to" :class="{ current: route.meta.menu === item.id }" :aria-current="route.meta.menu === item.id ? 'page' : undefined">
      <AppIcon :name="item.icon" :size="18" />{{ item.label }}
    </RouterLink>
  </nav>
</template>

<style scoped>
.menu {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 10;
  display: flex;
  max-width: var(--column);
  height: var(--menu-height);
  margin: 0 auto;
  --corner: min(var(--radius), max(0px, (100vw - var(--column)) * 100));
  border-radius: var(--corner) var(--corner) 0 0;
  background: var(--bar);
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.15);
}

a {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--s2);
  color: #ffffff;
  font-family: var(--font-logo);
  font-size: var(--text-body);
  font-weight: 700;
  font-style: italic;
  text-decoration: none;
  white-space: nowrap;
}

a + a {
  border-left: 1px solid rgba(255, 255, 255, 0.35);
}

.current {
  color: var(--yellow);
}
</style>
