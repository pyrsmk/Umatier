import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/inter/latin-800.css'
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-800.css'
import '@fontsource/m-plus-rounded-1c/latin-800.css'
import '@fontsource/roboto/latin-900-italic.css'
import { createWebHistory } from 'vue-router'
import { createUmatier } from './app.js'
import { tracked } from './loading.js'
import { watchNetwork } from './network.js'
import { startOutbox } from './outbox.js'
import './styles.css'

navigator.serviceWorker?.getRegistrations().then((registrations) => registrations.forEach((registration) => registration.unregister()))

const { app, router, api } = createUmatier({
  history: createWebHistory(),
  transport: (path, options) => fetch(path, options),
  state: JSON.parse(document.getElementById('state').textContent),
  track: tracked,
})

router.isReady().then(() => {
  app.mount('#app')
  watchNetwork()
  startOutbox(api)
})
