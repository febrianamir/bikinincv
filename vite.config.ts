import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// https://vite.dev/config/
export default defineConfig({
  // Relative asset paths: the build works from any folder on any static host.
  base: "./",
  plugins: [react(), tailwindcss()],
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
