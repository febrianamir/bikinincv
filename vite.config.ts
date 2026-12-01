import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { VitePWA } from "vite-plugin-pwa"

// https://vite.dev/config/
export default defineConfig({
  // Relative asset paths: the build works from any folder on any static host.
  base: "./",
  plugins: [
    react(),
    tailwindcss(),
    // An installable, offline-capable app. Every URL here is relative, so the
    // manifest and the service worker are scoped to whatever folder the build
    // is served from (e.g. /tools/bikinincv/) and nothing above it.
    VitePWA({
      // A new version waits until the visitor chooses to reload, so an open
      // editor never swaps code mid-edit (see UpdatePrompt).
      registerType: "prompt",
      injectRegister: false,
      manifest: {
        id: "./",
        name: "BikininCV",
        short_name: "BikininCV",
        description:
          "Bikin CV gratis langsung di browser. Pilih template, isi data, unduh PDF. Tanpa daftar, data tetap di perangkatmu.",
        lang: "id",
        start_url: "./",
        scope: "./",
        display: "standalone",
        theme_color: "#ffffff",
        background_color: "#eceef1",
        icons: [
          { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
          {
            src: "maskable-icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        // Precache the whole app, PDF fonts and template thumbnails included,
        // so an installed copy can make a PDF in any font while offline. The
        // share image is only for link previews; logo.png isn't used by the app.
        globPatterns: ["**/*.{html,js,css,woff,woff2,webp,png,svg}"],
        globIgnores: ["og.jpg", "logo.png"],
        // The editor chunk (react-pdf + pdf.js) is ~1.9 MB unminified.
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        // Hash routing: the only pages are the app's root and index.html.
        navigateFallback: "index.html",
        navigateFallbackAllowlist: [/\/(index\.html)?(\?.*)?$/],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "./src"),
    },
  },
  build: {
    // The lazily loaded editor chunk bundles react-pdf and pdf.js (~650 kB
    // gzipped). It is only fetched when a CV is opened.
    chunkSizeWarningLimit: 2000,
  },
  server: {
    // Keep the old app (kept for reference) out of the dev server's file watching.
    watch: { ignored: ["**/bikinincv/**"] },
  },
})
