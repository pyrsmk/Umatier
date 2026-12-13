import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { apiPlugin } from './dev/api-plugin.js'
import { ssrPlugin } from './dev/ssr-plugin.js'
import { umaVersionsPlugin } from './dev/uma-versions-plugin.js'

export default defineConfig(({ mode, isSsrBuild }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''))

  return {
    appType: 'custom',
    build: { copyPublicDir: !isSsrBuild },
    plugins: [vue(), apiPlugin(), ssrPlugin(), umaVersionsPlugin()],
  }
})
