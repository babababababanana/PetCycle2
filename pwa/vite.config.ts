import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'
import { VitePWA } from 'vite-plugin-pwa'

const config = defineConfig({
  publicDir: '../public',
  resolve: {
    tsconfigPaths: true,
    dedupe: ['react', 'react-dom'],
    alias: [
      {
        find: /^lucide-react$/,
        replacement: fileURLToPath(
          new URL(
            './node_modules/lucide-react/dist/esm/lucide-react.js',
            import.meta.url,
          ),
        ),
      },
    ],
  },
  server: { fs: { allow: ['..'] } },
  plugins: [
    VitePWA({
      outDir: '.output/public', // Matches where Nitro v3 outputs static client files
      registerType: 'autoUpdate',
      injectRegister: false, // Handled cleanly via React because TanStack Start uses SSR
      manifest: {
        name: 'PetCycle Companion',
        short_name: 'PetCycle',
        description:
          'Recycle bottles, care for your Aspin or Puspin, and support local shelters.',
        theme_color: '#16a34a',
        background_color: '#ffffff',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          {
            src: '/images/petcycle-logo-512.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/images/petcycle-logo-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/images/petcycle-logo-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,ico,png,svg,woff2}'],
      },
      devOptions: {
        enabled: true,
        type: 'module',
      },
    }),
    devtools(),
    nitro({ rollupConfig: { external: [/^@sentry\//] } }),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
  ],
})

export default config
