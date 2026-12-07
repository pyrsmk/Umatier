import { ref } from 'vue'

export const message = ref('')

let timer = null

export function toast(text) {
  message.value = text
  clearTimeout(timer)
  timer = setTimeout(() => (message.value = ''), 2600)
}
