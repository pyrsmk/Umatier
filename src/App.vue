<script setup>
import { useRoute } from 'vue-router'
import AppBar from './components/AppBar.vue'
import LoadingBar from './components/LoadingBar.vue'
import OfflineBanner from './components/OfflineBanner.vue'
import SignInSheet from './components/SignInSheet.vue'
import ToastHost from './components/ToastHost.vue'

const route = useRoute()
</script>

<template>
  <LoadingBar />
  <AppBar />
  <OfflineBanner />
  <RouterView :key="route.params.list ?? route.path" />
  <SignInSheet />
  <ToastHost />
</template>
