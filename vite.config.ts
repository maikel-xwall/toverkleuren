import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

/** Belongs to src/poort.ts: no manifest before the code is filled in, and a game page that is opened by itself goes to the front door. */
const poort = (): Plugin => ({
  name: 'poort', apply: 'build', enforce: 'post',
  transformIndexHtml: { order: 'post', handler: html => html.replace(/\s*<link rel="manifest"[^>]*>/, '') },
  writeBundle(o) {
    for (const spel of readdirSync(`${o.dir}/spel`)) {
      const p = `${o.dir}/spel/${spel}/index.html`;
      let html: string; try { html = readFileSync(p, 'utf8'); } catch { continue; }
      writeFileSync(p, html.replace(/<head>/, `<head><meta name="robots" content="noindex"><script>try{if(top===self&&!localStorage.getItem('speelparadijs:poort'))location.replace('../../')}catch(e){}</script>`));
    }
  }
});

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
        globPatterns: ['**/*.{js,css,html,svg,png,webp,mp3,m4a,ogg,wav,woff2,json}', 'spel/poes/*.bin'],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        globIgnores: ['splash/**', 'spel/geluidenspel/*.webp', 'spel/tijdrace/Build/**', 'spel/tijdrace/mp/**', 'spel/gianttrouble/Build/**', 'spel/spacebounce/Build/**', 'spel/zonequiz/Build/**', 'spel/duckshooters/Build/**', 'spel/musicmagic/Build/**', 'spel/trafficjam/Build/**', 'spel/fish/Build/**', 'spel/puzzel/Build/**', 'spel/dokternando/Build/**', 'spel/zonequiz/mp/**', 'spel/icefall/Build/**'],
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
        }, {
          // Monkey Town games: pictures and sounds per game (4 to 6 MB), kept from the first time on; a new version has a new name
          urlPattern: /\/spel\/(bananabash|candycatch|colorsplash|junglerescue)\/\w+\.bin$/,
          handler: 'CacheFirst',
          options: { cacheName: 'monkeytown', cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 8 } }
        }, {
          // Tijdrace: the Unity build and the pose reader are big, so they are kept from the first time on; a new build has new names
          urlPattern: /\/spel\/tijdrace\/(Build|mp)\//,
          handler: 'CacheFirst',
          options: { cacheName: 'tijdrace', cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 12 } }
        }, {
          // Space Bounce: in the same way; it reads poses with the files of Tijdrace
          urlPattern: /\/spel\/spacebounce\/Build\//,
          handler: 'CacheFirst',
          options: { cacheName: 'spacebounce', cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 8 } }
        }, {
          // Giant Trouble: in the same way; it reads poses with the files of Tijdrace too
          urlPattern: /\/spel\/gianttrouble\/Build\//,
          handler: 'CacheFirst',
          options: { cacheName: 'gianttrouble', cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 12 } }
        }, {
          urlPattern: /\/spel\/gianttrouble\/.+\.xml$/,
          handler: 'StaleWhileRevalidate',
          options: { cacheName: 'gianttrouble-tekst', cacheableResponse: { statuses: [200] } }
        }, {
          // Zone Quiz: the Unity build and the pose reader are big, so they are kept from the first time on; a new build has new names
          urlPattern: /\/spel\/zonequiz\/(Build|mp)\//,
          handler: 'CacheFirst',
          options: { cacheName: 'zonequiz', cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 12 } }
        }, {
          // Icefall: in the same way; it reads poses with the files of Tijdrace
          urlPattern: /\/spel\/icefall\/Build\//,
          handler: 'CacheFirst',
          options: { cacheName: 'icefall', cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 8 } }
        }, {
          // Duck Shooters: in the same way
          urlPattern: /\/spel\/duckshooters\/Build\//,
          handler: 'CacheFirst',
          options: { cacheName: 'duckshooters', cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 8 } }
        }, {
          // Music Magic: in the same way
          urlPattern: /\/spel\/musicmagic\/Build\//,
          handler: 'CacheFirst',
          options: { cacheName: 'musicmagic', cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 8 } }
        }, {
          // Traffic Jam: in the same way
          urlPattern: /\/spel\/trafficjam\/Build\//,
          handler: 'CacheFirst',
          options: { cacheName: 'trafficjam', cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 8 } }
        }, {
          // Fish: in the same way
          urlPattern: /\/spel\/fish\/Build\//,
          handler: 'CacheFirst',
          options: { cacheName: 'fish', cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 8 } }
        }, {
          // Puzzel: in the same way
          urlPattern: /\/spel\/puzzel\/Build\//,
          handler: 'CacheFirst',
          options: { cacheName: 'puzzel', cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 8 } }
        }, {
          // Dokter Nando: in the same way
          urlPattern: /\/spel\/dokternando\/Build\//,
          handler: 'CacheFirst',
          options: { cacheName: 'dokternando', cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 8 } }
        }],
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [/\/spel\//]
      }
    }),
    poort()
  ]
});
