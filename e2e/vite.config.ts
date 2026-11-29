import { fileURLToPath, URL } from 'node:url'

import { defineConfig, mergeConfig } from 'vite'

import base from '../vite.config'

const root = fileURLToPath(new URL('..', import.meta.url))

// A production build of the ledger (`app.html`) for the browser tests only. It goes to
// `e2e/.build/`, never `dist/`, so the deployed site stays landing-page only (record 0004).
export default mergeConfig(
  base,
  defineConfig({
    root,
    build: {
      outDir: fileURLToPath(new URL('./.build', import.meta.url)),
      emptyOutDir: true,
      rollupOptions: { input: { app: fileURLToPath(new URL('../app.html', import.meta.url)) } },
    },
    preview: { port: 4173, strictPort: true },
  }),
)
