import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'StudentOS ONE',
        short_name: 'StudentOS',
        description: 'Plan better. Learn smarter. Remember more. Focus deeper. Grow every day.',
        theme_color: '#B98AFF',
        background_color: '#0B0B12',
        display: 'standalone',
        start_url: './',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: 'index.html',
      },
    }),
  ],
  resolve: {
    alias: { '@': '/src' },
  },
  server: { port: 5173, strictPort: true },
  build: { target: 'es2022', sourcemap: false },
});
