<script setup>
import { useRoute } from 'vue-router'
import AppBar from './components/AppBar.vue'
import LoadingBar from './components/LoadingBar.vue'
import OfflineBanner from './components/OfflineBanner.vue'
import ToastHost from './components/ToastHost.vue'

const route = useRoute()
</script>

<template>
  <LoadingBar />
  <AppBar v-if="!route.meta.bare" />
  <OfflineBanner />
  <RouterView :key="route.params.list ?? route.path" />
  <ToastHost />
</template>
