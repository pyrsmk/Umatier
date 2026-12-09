import { ref } from 'vue'

export const signInNext = ref(null)

export const askSignIn = (next) => (signInNext.value = next)
