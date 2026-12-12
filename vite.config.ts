import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // GitHub Pages serves the app from https://<user>.github.io/mrny/
  base: '/mrny/',
  plugins: [
    react(),
    VitePWA({
      // A new version downloads in the background and is used on the next launch.
      registerType: 'autoUpdate',
      manifest: {
        id: '/mrny/',
        name: 'MRNY',
        short_name: 'MRNY',
        description: 'My personal workout tracker',
        lang: 'en',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#121214',
        theme_color: '#121214',
        icons: [
          { src: 'mrny-icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'mrny-icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'mrny-icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Everything the app needs is saved on the phone, fonts included.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
  },
});
