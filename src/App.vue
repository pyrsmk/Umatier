<script setup>
import { useRoute } from 'vue-router'
import AppBar from './components/AppBar.vue'
import AppSpinner from './components/AppSpinner.vue'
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
  <RouterView v-slot="{ Component }">
    <Suspense timeout="0">
      <component :is="Component" :key="route.params.list ?? route.path" />
      <template #fallback>
        <main class="page"><AppSpinner /></main>
      </template>
    </Suspense>
  </RouterView>
  <SignInSheet />
  <ToastHost />
</template>
