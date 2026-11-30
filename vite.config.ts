import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'DS · 数学查缺补漏',
        short_name: 'DS 数学',
        description: '以知识依赖图谱为核心的数学诊断与补漏系统，小初高到高数、线代、概率。',
        lang: 'zh-CN',
        theme_color: '#1b1917',
        background_color: '#faf7f0',
        display: 'standalone',
        start_url: './',
        scope: './',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff,woff2}'],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        navigateFallback: 'index.html',
      },
    }),
  ],
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // 内容库（768 道题的文字）体量大且很少变，单独切出去方便缓存
        manualChunks(id: string) {
          if (id.includes('node_modules/katex')) return 'katex';
          if (/node_modules\/(react|react-dom|scheduler|react-router)/.test(id)) return 'react';
          if (id.includes('/src/data/content/')) return 'content';
          return undefined;
        },
      },
    },
  },
});
