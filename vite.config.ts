import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ command }) => {
  const basePath =
    process.env.VITE_BASE_PATH || (command === 'build' ? '/Madar-Studio-/' : '/');

  return {
    base: basePath,
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        base: basePath,
        scope: basePath,
        includeAssets: [
          'icon.svg',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
          'screenshot-mobile.png',
          'privacy.html',
        ],
        manifest: {
          id: basePath,
          name: 'Madar Studio — مدار ستوديو',
          short_name: 'مدار ستوديو',
          description:
            'برنامج مونتاج فيديو احترافي بالذكاء الاصطناعي وتصدير 4K وحفظ مشفر محلياً للكمبيوتر والموبايل.',
          theme_color: '#0B0D11',
          background_color: '#0B0D11',
          display: 'standalone',
          display_override: ['window-controls-overlay', 'standalone'],
          orientation: 'any',
          start_url: basePath,
          scope: basePath,
          lang: 'ar',
          dir: 'rtl',
          prefer_related_applications: false,
          related_applications: [
            {
              platform: 'play',
              id: 'io.github.abuelkher3344_del.twa',
              url: 'https://play.google.com/store/apps/details?id=io.github.abuelkher3344_del.twa',
            },
          ],
          categories: ['video', 'photo', 'productivity', 'utilities'],
          icons: [
            {
              src: `${basePath}pwa-192x192.png`,
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: `${basePath}pwa-512x512.png`,
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: `${basePath}pwa-maskable-512x512.png`,
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
          screenshots: [
            {
              src: `${basePath}src/assets/images/hero_editing_suite_1796311312162.jpg`,
              sizes: '1376x768',
              type: 'image/jpeg',
              form_factor: 'wide',
              label: 'Madar Studio — واجهة استوديو المونتاج للكمبيوتر',
            },
            {
              src: `${basePath}screenshot-mobile.png`,
              sizes: '540x960',
              type: 'image/png',
              form_factor: 'narrow',
              label: 'Madar Studio — واجهة المونتاج للموبايل والأندرويد',
            },
          ],
          shortcuts: [
            {
              name: 'فتح استوديو المونتاج',
              short_name: 'الاستوديو',
              description: 'ابدأ تحرير الفيديو مباشرة على الخط الزمني',
              url: `${basePath}?view=studio`,
              icons: [
                {
                  src: `${basePath}pwa-192x192.png`,
                  sizes: '192x192',
                  type: 'image/png',
                },
              ],
            },
            {
              name: 'سياسة الخصوصية',
              short_name: 'الخصوصية',
              description: 'سياسة الخصوصية لتطبيق مدار ستوديو',
              url: `${basePath}privacy.html`,
              icons: [
                {
                  src: `${basePath}pwa-192x192.png`,
                  sizes: '192x192',
                  type: 'image/png',
                },
              ],
            },
          ],
        },
        workbox: {
          skipWaiting: true,
          clientsClaim: true,
          cleanupOutdatedCaches: true,
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          navigateFallback: 'index.html',
          navigateFallbackDenylist: [/\/\.well-known\//, /\/privacy\.html$/],
          globPatterns: ['**/*.{js,css,html,ico,png,jpg,jpeg,svg,woff,woff2}'],
          globIgnores: ['**/.well-known/**'],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
          suppressWarnings: true,
        },
      }),
      // Copies src/assets into dist/ and ensures GitHub Pages SPA fallback (404.html)
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
          const indexHtml = path.join(distDir, 'index.html');
          const fallback404 = path.join(distDir, '404.html');
          if (fs.existsSync(indexHtml)) {
            fs.copyFileSync(indexHtml, fallback404);
          }
          const publicWellKnown = path.resolve(__dirname, 'public/.well-known');
          const distWellKnown = path.join(distDir, '.well-known');
          if (fs.existsSync(distDir) && fs.existsSync(publicWellKnown)) {
            fs.cpSync(publicWellKnown, distWellKnown, { recursive: true, force: true });
          }
          const publicNoJekyll = path.resolve(__dirname, 'public/.nojekyll');
          if (fs.existsSync(distDir) && fs.existsSync(publicNoJekyll)) {
            fs.copyFileSync(publicNoJekyll, path.join(distDir, '.nojekyll'));
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
