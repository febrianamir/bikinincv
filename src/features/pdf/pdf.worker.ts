// The pdf.js worker runs in its own global scope, so the app's polyfills don't
// reach it. This wrapper applies them before starting pdf.js's worker code.
import "@/polyfills"
import "pdfjs-dist/legacy/build/pdf.worker.min.mjs"
