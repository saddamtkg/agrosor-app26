// এই ফাইলে অ্যাপ বানানোর সেটিং আছে।
// অ্যাপের নাম, রঙ বা আইকন বদলাতে চাইলে নিচের "manifest" অংশ বদলাও।

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate', // নতুন সংস্করণ পুশ করলে ফোনের অ্যাপ নিজে নিজে আপডেট হবে
      includeAssets: ['icons/apple-touch-icon.png'],
      manifest: {
        name: 'অগ্রসর ফর্ম ক্যালকুলেটর',
        short_name: 'অগ্রসর ক্যালক',
        description: 'অগ্রসর বিনিয়োগ ফর্মের ০৩, ০৪, ০৬ নং-এর হিসাব ও মন্তব্য',
        lang: 'bn',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#1f3864',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: { environment: 'node' },
})
