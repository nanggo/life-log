import adapter from '@sveltejs/adapter-vercel'
import { sveltekit } from '@sveltejs/kit/vite'
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'
import { mdsvex } from 'mdsvex'
import { visualizer } from 'rollup-plugin-visualizer'
import { defineConfig } from 'vite'
import compression from 'vite-plugin-compression2'

import mdsvexConfig from './mdsvex.config.js'
import postLoaders from './scripts/post-loaders.js'

export default defineConfig(({ mode }) => ({
  plugins: [
    tailwindcss(),
    postLoaders(),
    sveltekit({
      extensions: ['.svelte', ...mdsvexConfig.extensions],
      preprocess: [vitePreprocess(), mdsvex(mdsvexConfig)],

      adapter: adapter({
        runtime: 'nodejs24.x'
      }),

      prerender: {
        entries: ['/', '/about', '/posts', '/tags', '/sitemap.xml', '/rss.xml'],
        handleMissingId: 'warn',
        handleHttpError: ({ status, path, referrer, message }) => {
          // Ignore 404 errors for asset files during prerendering
          if (
            status === 404 &&
            (path.includes('.png') ||
              path.includes('.jpg') ||
              path.includes('.jpeg') ||
              path.includes('.webp') ||
              path.includes('.avif'))
          ) {
            console.warn(`Ignoring missing image during prerender: ${path}`)
            return
          }
          throw new Error(`${status} ${path} (referenced from ${referrer}): ${message}`)
        }
      }
    }),
    compression({
      algorithm: ['gzip', 'brotliCompress'],
      deleteOriginalAssets: false
    }),
    // 번들 분석을 위한 visualizer (프로덕션 빌드 시에만)
    ...(mode === 'production'
      ? [
          visualizer({
            filename: 'bundle-analysis.html',
            open: false,
            gzipSize: true,
            brotliSize: true,
            template: 'treemap'
          })
        ]
      : [])
  ],
  // allows vite access to ./posts
  server: {
    fs: {
      allow: ['./']
    }
  },
  build: {
    // 소스맵은 개발에서만 노출하고 프로덕션에서는 hidden으로 생성
    sourcemap: mode === 'development' ? true : 'hidden',
    // Vercel CI에서 빌드 속도 향상을 위해 압축 크기 계산 생략
    reportCompressedSize: false
  }
}))
