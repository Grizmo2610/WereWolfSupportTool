import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

import { yamlContent } from './build/yamlContent.ts'

const BACKGROUND = '#05070b'
const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string }

// `--mode app` builds the files packed into the phone app, which needs no service worker
export default defineConfig(({ mode }) => ({
  define: { __APP_VERSION__: JSON.stringify(version) },
  resolve: { alias: { '#platform': fileURLToPath(new URL(`./src/platform/${mode === 'app' ? 'app' : 'web'}.ts`, import.meta.url)) } },
  build: { outDir: mode === 'app' ? 'dist-app' : 'dist' },
  publicDir: 'assets/icons',
  plugins: [
    yamlContent(),
    react(),
    tailwindcss(),
    mode === 'app' && {
      name: 'android-webview-update',
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: 'webview-update.html',
          source: readFileSync(new URL('./build/android/webview-update.html', import.meta.url)),
        })
      },
    },
    VitePWA({
      disable: mode === 'app',
      registerType: 'prompt',
      manifest: {
        name: 'Werewolf',
        short_name: 'Werewolf',
        description: 'Trợ lý cho quản trò Ma Sói, chơi cả khi không có mạng',
        lang: 'vi',
        display: 'standalone',
        background_color: BACKGROUND,
        theme_color: BACKGROUND,
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'] },
    }),
  ],
}))
