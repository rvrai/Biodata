import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png'],
      manifest: {
        name: 'Raj Vaibhav Rai Portfolio',
        short_name: 'RV Rai',
        description: 'Professional portfolio of Raj Vaibhav Rai, Senior Android Developer',
        theme_color: '#0a0a0a',
        background_color: '#0a0a0a',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,webp,svg,woff,woff2}', 'particles/raj-portrait-packed.json'],
        // Never precache the server-side data fallback or heavy binary assets
        globIgnores: ['**/cache/data.json', '**/cache/data.md', '**/Raj_Vaibhav_Rai_Android.pdf'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/(?:llms\.txt|robots\.txt|sitemap\.xml)(?:\?|$)/],
        runtimeCaching: [
          {
            // The /cache/data.json fallback must always come fresh from the server
            // and must NEVER be saved in the browser cache (per project requirement).
            urlPattern: /\/cache\/data\.json$/i,
            handler: 'NetworkOnly',
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // <== 365 days
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gstatic-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // <== 365 days
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },

        ]
      }
    })
  ],
  build: {
    // Default graph-based chunks keep lazy routes & decorative assets
    // out of the public startup bundle; no deployment/PWA change.
    chunkSizeWarningLimit: 1000,
    cssCodeSplit: true,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    }
  },
  define: {
    'import.meta.env.VITE_SITE_URL': JSON.stringify('https://rajvaibhavrai.in')
  }
})
