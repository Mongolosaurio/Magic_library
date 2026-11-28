import { svelte } from '@sveltejs/vite-plugin-svelte';
import { VitePWA } from 'vite-plugin-pwa';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/**
 * Content Security Policy: tells the browser where the app may load code from and which
 * sites it may talk to. Anything else is blocked, even if bad code ever got in.
 * Only in the built app: the development server needs more freedom.
 */
const POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  // Svelte writes styles straight on elements (style="...").
  "style-src 'self' 'unsafe-inline'",
  // Pixel art is drawn as data: pictures; covers are shown from blob: addresses.
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  // The search sites. Open Library covers are sent on to archive.org.
  'connect-src ' +
    [
      "'self'",
      'https://openlibrary.org',
      'https://covers.openlibrary.org',
      'https://archive.org',
      'https://*.archive.org',
      'https://graphql.anilist.co',
      'https://*.anilist.co',
      'https://kitsu.io',
      'https://kitsu.app',
    ].join(' '),
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

function securityPolicy(): Plugin {
  return {
    name: 'security-policy',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: POLICY },
        injectTo: 'head-prepend',
      },
    ],
  };
}

export default defineConfig({
  // Relative paths, so the built app also works from a sub-folder (e.g. GitHub Pages).
  base: './',
  plugins: [
    svelte(),
    securityPolicy(),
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
      // Only .woff2 fonts: every current browser uses them, the older .woff copies are never read.
      workbox: { globPatterns: ['**/*.{js,css,html,png,svg,woff2}'] },
    }),
  ],
  test: {
    environment: 'node',
    setupFiles: ['fake-indexeddb/auto'],
  },
});
