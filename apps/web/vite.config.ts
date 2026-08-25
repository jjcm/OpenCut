import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { cloudflare } from '@cloudflare/vite-plugin'

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    cloudflare({ viteEnvironment: { name: 'ssr' } }),
    tailwindcss(),
    tanstackStart({
      // Routes are static content today; prerender them to static HTML so
      // requests skip per-request SSR.
      prerender: {
        enabled: true,
        crawlLinks: true,
        // Emit editor.html instead of editor/index.html so /editor is served
        // directly without a trailing-slash redirect.
        autoSubfolderIndex: false,
      },
      server: {
        build: {
          // Inline route CSS into the SSR HTML: removes the render-blocking
          // stylesheet round trip on first visit.
          inlineCss: true,
        },
      },
    }),
    viteReact(),
  ],
})

export default config
