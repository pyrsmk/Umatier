<script setup>
import { useRoute } from 'vue-router'
import AppBar from './components/AppBar.vue'
import BottomMenu from './components/BottomMenu.vue'
import OfflineBanner from './components/OfflineBanner.vue'
import ToastHost from './components/ToastHost.vue'

const route = useRoute()
</script>

<template>
  <AppBar v-if="!route.meta.bare" />
  <OfflineBanner />
  <RouterView />
  <BottomMenu v-if="!route.meta.bare" />
  <ToastHost />
</template>
