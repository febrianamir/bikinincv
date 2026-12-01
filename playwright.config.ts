import { defineConfig, devices } from "@playwright/test"

const PORT = 4173

// End-to-end tests run against the production build served statically, the
// same way the app is deployed: no backend, everything in the browser.
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI
    ? [["github"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://localhost:${PORT}/`,
    trace: "on-first-retry",
    acceptDownloads: true,
    // The offline cache downloads the whole app (~7.5 MB) in the background.
    // Tests that don't need it skip it; e2e/pwa.spec.ts turns it back on.
    serviceWorkers: "block",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
  ],
  webServer: {
    command: `npm run build && npx vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
})
