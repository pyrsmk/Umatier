import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
import { apiPlugin } from './dev/api-plugin.js'

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''))

  return {
    plugins: [
      vue(),
      apiPlugin(),
      VitePWA({
        strategies: 'injectManifest',
        srcDir: 'src',
        filename: 'sw.js',
        registerType: 'autoUpdate',
        injectManifest: { globPatterns: ['**/*.{js,css,html,svg,woff2}', 'ranks/*.png', '*.png'] },
        devOptions: { enabled: true, type: 'module' },
        manifest: {
          name: 'Umatier',
          short_name: 'Umatier',
          description: 'Community tier lists for Umamusume: Pretty Derby',
          lang: 'en',
          start_url: '/',
          display: 'standalone',
          orientation: 'portrait',
          background_color: '#d8f3c6',
          theme_color: '#2a5dfa',
          icons: [
            { src: '/pwa-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/pwa-512.png', sizes: '512x512', type: 'image/png' },
            { src: '/pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
      }),
    ],
  }
})
