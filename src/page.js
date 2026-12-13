import { useSSRContext, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export const HOME = {
  title: 'Umatier · Community tier lists for Umamusume',
  description: 'Community tier lists for Umamusume: Pretty Derby. Pick a list, place every uma in its tier, and see where the community lands.',
  path: '/',
}

export function useHead(head) {
  if (import.meta.env.SSR) {
    useSSRContext().head = head
    return
  }
  watchEffect(() => {
    const page = head()
    if (page) document.title = page.title
  })
}

export function useCanonical() {
  const route = useRoute()
  const router = useRouter()
  const context = import.meta.env.SSR ? useSSRContext() : null
  return (path) => {
    if (route.path === path) return
    if (context) context.redirect = path
    else router.replace({ path, query: route.query })
  }
}
