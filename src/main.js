import { createApp } from 'vue'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/inter/latin-800.css'
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-800.css'
import '@fontsource/m-plus-rounded-1c/latin-800.css'
import '@fontsource/roboto/latin-900-italic.css'
import App from './App.vue'
import { router } from './router.js'
import { longPress } from './directives/longPress.js'
import './styles.css'

navigator.serviceWorker?.getRegistrations().then((registrations) => registrations.forEach((registration) => registration.unregister()))

createApp(App).use(router).directive('long-press', longPress).mount('#app')
