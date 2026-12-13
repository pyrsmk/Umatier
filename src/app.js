import { createSSRApp } from 'vue'
import App from './App.vue'
import { API, createApi } from './api.js'
import { longPress } from './directives/longPress.js'
import { createAppRouter } from './router.js'
import { createSession, SESSION } from './session.js'

export function createUmatier({ history, transport, state = {}, record, track }) {
  const session = createSession(transport, state.session)
  const api = createApi({ transport, session, preloaded: state.responses, record, track })
  const router = createAppRouter(history, session)
  const app = createSSRApp(App).use(router).directive('long-press', longPress).provide(SESSION, session).provide(API, api)
  return { app, router, session, api }
}
