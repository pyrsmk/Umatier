import { createRouter, createWebHistory } from 'vue-router'
import { signedIn } from './auth.js'
import { me, ready } from './me.js'

const routes = [
  { path: '/', component: () => import('./views/HomeView.vue') },
  { path: '/l/:list', component: () => import('./views/ListView.vue') },
  { path: '/l/:list/edit', name: 'edit', component: () => import('./views/ListView.vue'), meta: { profile: true } },
  { path: '/l/:list/trainers', component: () => import('./views/TrainersView.vue') },
  { path: '/l/:list/u/:user', component: () => import('./views/ListView.vue') },
  { path: '/u/:user', component: () => import('./views/ProfileView.vue') },
  { path: '/signin', component: () => import('./views/SignInView.vue'), meta: { bare: true } },
  { path: '/setup', component: () => import('./views/SetupView.vue'), meta: { signedIn: true } },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

let browsing = false

router.beforeEach(async (to, from) => {
  await ready
  if (from.path === '/signin') browsing = true
  if (to.path === '/' && !signedIn.value && !browsing) return '/signin'
  const next = { query: { next: to.fullPath } }
  if ((to.meta.profile || to.meta.signedIn) && !signedIn.value) return { path: '/signin', ...next }
  if (signedIn.value && !me.profile && to.path !== '/setup' && to.path !== '/signin') return { path: '/setup', ...next }
  if (to.name === 'edit') return { path: `/l/${to.params.list}/u/${me.profile.name.toLowerCase()}`, query: { edit: '' } }
})
