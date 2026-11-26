import { svelte } from '@sveltejs/vite-plugin-svelte';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative paths, so the built app also works from a sub-folder (e.g. GitHub Pages).
  base: './',
  plugins: [
    svelte(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['icon-180.png'],
      manifest: {
        name: 'Librería de recuerdos',
        short_name: 'Librería',
        description: 'A pixel art magic library for the books you have read.',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        background_color: '#171226',
        theme_color: '#171226',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,png,svg,woff,woff2}'] },
    }),
  ],
  test: {
    environment: 'node',
    setupFiles: ['fake-indexeddb/auto'],
  },
});
