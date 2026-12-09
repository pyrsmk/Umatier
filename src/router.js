import { createRouter, createWebHistory } from 'vue-router'
import { signedIn } from './auth.js'
import { me, ready } from './me.js'
import { askSignIn } from './signin.js'

const routes = [
  { path: '/', component: () => import('./views/HomeView.vue') },
  { path: '/l/:list', component: () => import('./views/ListView.vue') },
  { path: '/l/:list/edit', name: 'edit', component: () => import('./views/ListView.vue'), meta: { profile: true } },
  { path: '/l/:list/trainers', component: () => import('./views/TrainersView.vue') },
  { path: '/l/:list/u/:user', component: () => import('./views/ListView.vue') },
  { path: '/u/:user', component: () => import('./views/ProfileView.vue') },
  { path: '/setup', component: () => import('./views/SetupView.vue'), meta: { signedIn: true } },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach(async (to, from) => {
  await ready
  if ((to.meta.profile || to.meta.signedIn) && !signedIn.value) {
    askSignIn(to.fullPath)
    return from.matched.length ? false : '/'
  }
  if (signedIn.value && !me.profile && to.path !== '/setup') return { path: '/setup', query: { next: to.fullPath } }
  if (to.name === 'edit') return { path: `/l/${to.params.list}/u/${me.profile.name.toLowerCase()}` }
})
