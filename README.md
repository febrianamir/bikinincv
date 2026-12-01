# BikininCV

A free CV maker that runs entirely in the browser. Pick a template, fill in your
details, and download an A4 PDF. There are no accounts and no backend: CVs are
saved in the browser's `localStorage`, and PDFs are generated on the device.

This is a rewrite of the original BikininCV, which used Go, Postgres and
Svelte, with chromedp for PDF export. The new app doesn't depend on the old
source code; lint and the dev server ignore any leftover `bikinincv/` folder.

## Stack

- React 19, TypeScript, Vite
- Tailwind CSS v4 and shadcn/ui (Radix)
- [`@react-pdf/renderer`](https://react-pdf.org) builds the PDF in the browser.
  [`pdfjs-dist`](https://github.com/mozilla/pdf.js) draws that same PDF as the
  live preview, so the preview always matches the download.
- zustand (with `persist`) for state in `localStorage`, zod to validate stored
  data and imported backups, immer for edits
- dnd-kit for reordering items and sections
- vite-plugin-pwa (Workbox) makes it installable and usable offline
- Playwright for end-to-end tests

## Commands

```bash
npm install
npm run dev          # dev server
npm run build        # typecheck + production build into dist/
npm run preview      # serve dist/ locally
npm run typecheck    # tsc -b (app, config and e2e)
npm run lint
npm run format
npm run test:e2e     # builds, serves and runs Playwright (Chromium + Firefox)
```

The first time you run the tests, install the browsers with
`npx playwright install chromium firefox`.

## Deploying

`npm run build` produces a static site in `dist/`. Upload it to any static host
(GitHub Pages, Netlify, Cloudflare Pages, S3, or a plain web server). It needs no
server-side rendering or rewrite rules:

- routes use the URL hash (`/#/cv/…`)
- asset paths are relative (`base: "./"`), so the site also works from a
  subfolder

### Installable app (PWA)

The build includes `manifest.webmanifest` and a service worker, `sw.js`. Both
use relative URLs, so the installed app is scoped to the folder `dist/` is
served from. If you serve it at `/tools/bikinincv/`, it controls only that
folder. Other pages on the same site are not cached or intercepted.

- The first visit caches the whole app in the background (about 7.5 MB,
  including PDF fonts and template thumbnails). After that, the app works
  offline, PDF download included. `og.jpg` is not cached.
- When a new build is deployed, open tabs show a "new version" toast. The new
  code loads only when the visitor clicks Reload, so an open editor is never
  swapped mid-edit.
- Serve over HTTPS (localhost is fine for testing). Upload `sw.js` with the rest
  of `dist/`, and don't give it a long `Cache-Control` max-age.
- Icons are in `public/` (`pwa-*.png`, `maskable-icon-512x512.png`,
  `apple-touch-icon-180x180.png`), drawn from `favicon.svg`.

## How it's organized

```
src/
  features/resume/   data model, templates, defaults, zod schema, store, backup
  features/pdf/      react-pdf document, fonts, icons, render + preview
  features/editor/   editor page, content/design panels, form fields
  pages/             landing, CV list, privacy/terms, 404
  i18n/              en.ts (source of truth) and id.ts; useI18n() hook
  components/        site header/footer, logo, language toggle, ui/ (shadcn)
e2e/                 Playwright specs and helpers
```

### Data and storage

| localStorage key       | Contents                                                  |
| ---------------------- | --------------------------------------------------------- |
| `bikinincv:v1`         | All CVs (`{ state: { resumes }, version }`)               |
| `bikinincv:settings`   | UI language                                               |
| `bikinincv:thumbnails` | Small JPEG previews for the CV list (safe to delete)      |
| `bikinincv:corrupt:*`  | Unreadable data moved aside on startup, kept for recovery |

- Writes are debounced (300 ms) and flushed when the tab is hidden or closed.
- Other open tabs reload when one tab saves.
- Photos are center-cropped to 400 px JPEGs, roughly 30–60 KB each.
- To change the data shape, bump `STORAGE_VERSION` in
  `src/features/resume/store-keys.ts` and add a step to `migrate` in
  `src/features/resume/store.ts`.

### PDF output

- **Templates:** the five templates and the visual spec (sizes, spacing,
  colors) are ported from the original Chrome template, converted from CSS
  pixels to PDF points.
- **Fonts:** embedded from `@fontsource`: Roboto, Inter, "Arial" and "Times
  New Roman". The last two use the metric-compatible Arimo and Tinos. Each
  family falls back through its Latin Extended and Vietnamese subsets, so names
  like "Łukasz" or "Nguyễn" render.
- **Page breaks:** a section title is kept on the same page as its first entry,
  so headings are never stranded. Two-column layouts continue both columns onto
  each new page.
- **ATS-safe headings:** heading letter-spacing is held at 1pt. Wider tracking
  makes text extractors, and so ATS software, read headings as "S U M M A R Y".
- **Fixed words:** words printed in the PDF itself ("Present" / "Sekarang")
  follow each CV's language setting, not the interface language.
