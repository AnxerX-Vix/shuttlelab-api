import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    // Konfigurasi Service Worker dan Web Manifest agar PWA siap di-install
    VitePWA({
      registerType: 'autoUpdate',
      // Daftar aset statis lokal yang di-precache untuk mode offline
      includeAssets: [
        'favicon.svg',
        'pwa-192x192.png',
        'pwa-512x512.png',
        'pwa-192x192.svg',
        'pwa-512x512.svg',
        'images/placeholder-gear.svg',
        'images/placeholder-technique.svg'
      ],
      manifest: {
        name: 'ShuttleLab — Direktori Gear & Teknik Badminton',
        short_name: 'ShuttleLab',
        description: 'Direktori Gear & Panduan Teknik Dasar Badminton',
        theme_color: '#059669',
        background_color: '#0F172A',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        orientation: 'portrait',
        // Ikon PNG resolusi wajib agar Chrome Android memunculkan opsi Install App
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
          },
          {
            src: 'pwa-192x192.svg',
            sizes: '192x192',
            type: 'image/svg+xml'
          },
          {
            src: 'pwa-512x512.svg',
            sizes: '512x512',
            type: 'image/svg+xml'
          }
        ]
      }
    })
  ]
});
