import { createRouter, createWebHistory } from 'vue-router'
import { signedIn } from './auth.js'
import { me, ready } from './me.js'

const routes = [
  { path: '/', component: () => import('./views/HomeView.vue'), meta: { menu: 'home' } },
  { path: '/search', component: () => import('./views/SearchView.vue'), meta: { menu: 'search' } },
  { path: '/me', component: () => import('./views/MyListsView.vue'), meta: { menu: 'lists', profile: true } },
  { path: '/l/:id', component: () => import('./views/ListView.vue'), meta: { menu: 'home' } },
  { path: '/l/:id/edit', component: () => import('./views/RankingView.vue'), meta: { menu: 'lists', profile: true } },
  { path: '/l/:id/trainers', component: () => import('./views/TrainersView.vue'), meta: { menu: 'home' } },
  { path: '/l/:id/u/:user', component: () => import('./views/SharedRankingView.vue'), meta: { menu: 'home' } },
  { path: '/u/:id', component: () => import('./views/ProfileView.vue'), meta: { menu: 'profile' } },
  { path: '/signin', component: () => import('./views/SignInView.vue'), meta: { bare: true } },
  { path: '/setup', component: () => import('./views/SetupView.vue'), meta: { menu: 'profile', signedIn: true } },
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
})
