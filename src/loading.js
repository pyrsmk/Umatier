import { ref } from 'vue'

export const activeRequests = ref(0)

export async function tracked(work) {
  activeRequests.value += 1
  try {
    return await work()
  } finally {
    activeRequests.value -= 1
  }
}
