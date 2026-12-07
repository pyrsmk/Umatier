import { createApp } from 'vue'
import { registerSW } from 'virtual:pwa-register'
import '@fontsource/zen-maru-gothic/latin-500.css'
import '@fontsource/zen-maru-gothic/latin-700.css'
import '@fontsource/m-plus-rounded-1c/latin-800.css'
import '@fontsource/roboto/latin-700-italic.css'
import '@fontsource/roboto/latin-900-italic.css'
import App from './App.vue'
import { router } from './router.js'
import { longPress } from './directives/longPress.js'
import './styles.css'

const updateSW = registerSW({ immediate: true, onNeedRefresh: () => updateSW(true) })

createApp(App).use(router).directive('long-press', longPress).mount('#app')
