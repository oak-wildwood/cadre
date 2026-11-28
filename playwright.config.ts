import { defineConfig, devices } from '@playwright/test'

// Browser tests that need a real engine (docs/dev.md). They run against a production build of
// the ledger in `e2e/.build/` (see e2e/vite.config.ts), served by `vite preview`.
export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.e2e.ts',
  timeout: 120_000,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'off',
  },
  // Chromium only: the heap check uses the DevTools protocol (record 0011, consequences).
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npx vite build -c e2e/vite.config.ts && npx vite preview -c e2e/vite.config.ts',
    url: 'http://localhost:4173/app.html',
    reuseExistingServer: !process.env.CI,
  },
})
