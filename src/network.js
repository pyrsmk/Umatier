import { ref } from 'vue'

export const online = ref(true)

export function watchNetwork() {
  online.value = navigator.onLine
  window.addEventListener('online', () => (online.value = true))
  window.addEventListener('offline', () => (online.value = false))
}
