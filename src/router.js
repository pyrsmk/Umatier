import { createRouter } from 'vue-router'

const routes = [
  { path: '/', component: () => import('./views/HomeView.vue') },
  { path: '/l/:list', component: () => import('./views/ListView.vue') },
  { path: '/l/:list/edit', name: 'edit', component: () => import('./views/ListView.vue'), meta: { profile: true } },
  { path: '/l/:list/trainers', component: () => import('./views/TrainersView.vue') },
  { path: '/l/:list/u/:user', component: () => import('./views/ListView.vue') },
  { path: '/u/:user', component: () => import('./views/ProfileView.vue') },
  { path: '/setup', component: () => import('./views/SetupView.vue'), meta: { signedIn: true } },
  { path: '/:pathMatch(.*)*', redirect: '/', meta: { missing: true } },
]

export function createAppRouter(history, session) {
  const router = createRouter({
    history,
    routes,
    scrollBehavior: () => ({ top: 0 }),
  })

  router.beforeEach((to, from) => {
    const { signedIn, state } = session
    if ((to.meta.profile || to.meta.signedIn) && !signedIn.value) {
      session.askSignIn(to.fullPath)
      return from.matched.length ? false : '/'
    }
    if (signedIn.value && !state.profile && to.path !== '/setup') return { path: '/setup', query: { next: to.fullPath } }
    if (to.name === 'edit') return { path: `/l/${to.params.list}/u/${state.profile.name.toLowerCase()}` }
  })

  return router
}
