import { defineConfig } from 'vite'
export default defineConfig({
  plugins: [
    {
      name: 'preload-hud-fonts',
      apply: 'build',
      transformIndexHtml(_, { bundle }) {
        return Object.keys(bundle ?? {})
          .filter((path) => /\/(baloo-2|signika)-(latin|vietnamese)-wght-normal-.*\.woff2$/.test(path))
          .map((path) => ({
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'font',
              type: 'font/woff2',
              crossorigin: 'anonymous',
              href: '/' + path,
            },
            injectTo: 'head' as const,
          }))
      },
    },
  ],
  server: { proxy: { '/api': 'http://127.0.0.1:3100' } },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: { groups: [{ name: 'three', test: /node_modules[\\/]three[\\/]build[\\/]/ }] },
      },
    },
  },
})
