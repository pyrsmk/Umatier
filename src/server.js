import { ref, watch } from 'vue'

const KEY = 'umatier:server'

export const server = ref(localStorage.getItem(KEY) === 'jp' ? 'jp' : 'global')

watch(server, (value) => localStorage.setItem(KEY, value))
