import type { FontFileKey, FontSources } from "./fonts"

// Vite turns each font file into a hashed asset URL. The glob is eager so the
// URLs are known synchronously; only URL strings end up in the JS bundle and
// the font files are fetched by react-pdf when a PDF actually uses them.
const files = import.meta.glob<string>(
  [
    "/node_modules/@fontsource/roboto/files/roboto-{latin,latin-ext,vietnamese}-{400,500,600,700}-{normal,italic}.woff",
    "/node_modules/@fontsource/inter/files/inter-{latin,latin-ext,vietnamese}-{400,500,600,700}-{normal,italic}.woff",
    "/node_modules/@fontsource/arimo/files/arimo-{latin,latin-ext,vietnamese}-{400,500,600,700}-{normal,italic}.woff",
    "/node_modules/@fontsource/tinos/files/tinos-{latin,latin-ext,vietnamese}-{400,700}-{normal,italic}.woff",
  ],
  { eager: true, query: "?url", import: "default" }
)

export const fontSources: FontSources = Object.fromEntries(
  Object.entries(files).map(([path, url]) => {
    const key = path.split("/").pop()!.replace(".woff", "") as FontFileKey
    return [key, url]
  })
)
