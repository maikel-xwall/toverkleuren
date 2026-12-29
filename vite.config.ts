import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // Relatief pad: werkt op GitHub Pages (https://<gebruiker>.github.io/toverkleuren/) en lokaal.
  base: './',
  build: { target: 'es2020', assetsInlineLimit: 0 },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['icons/*.png', 'icons/*.svg'],
      manifest: {
        name: "Mila's Speelparadijs",
        short_name: 'Speelparadijs',
        description: 'Kleuren, leren en spelen voor jonge kinderen.',
        lang: 'nl',
        start_url: './',
        scope: './',
        display: 'fullscreen',
        orientation: 'any',
        background_color: '#fff6ec',
        theme_color: '#ffd6e8',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        // a new version takes over right away (otherwise it waits until every tab/app window is closed)
        skipWaiting: true,
        clientsClaim: true,
        globPatterns: ['**/*.{js,css,html,svg,png,webp,mp3,m4a,ogg,wav,woff2,json}'],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        globIgnores: ['splash/**', 'spel/geluidenspel/*.webp'],
        // Raak het plaatje: each theme (3 to 4 MB) is fetched when it is chosen, and kept for offline use from then on
        runtimeCaching: [{
          urlPattern: /\/spel\/raakhetplaatje\/\w+\.bin$/,
          handler: 'StaleWhileRevalidate',
          options: { cacheName: 'raakhetplaatje', cacheableResponse: { statuses: [200] } }
        }, {
          // Geluidenspel: photos and sounds per language, in the same way
          urlPattern: /\/spel\/geluidenspel\/\w+\.(bin|webp)$/,
          handler: 'StaleWhileRevalidate',
          options: { cacheName: 'geluidenspel', cacheableResponse: { statuses: [200] } }
        }],
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [/\/spel\//]
      }
    })
  ]
});
