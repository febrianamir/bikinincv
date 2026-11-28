import { useEffect, useRef, useState } from "react"
// pdf.js's legacy build, not the default one: the default build reads the
// ES2025 `Iterator` global at load time (in the page and in its worker) and
// throws "Iterator is not defined" in browsers older than Chrome 122 /
// Firefox 131 / Safari 18.4. The legacy build polyfills most of what it needs;
// see src/polyfills.ts and ./pdf.worker.ts for the rest.
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs"
import type { PDFDocumentLoadingTask } from "pdfjs-dist/legacy/build/pdf.mjs"
import workerUrl from "./pdf.worker.ts?worker&url"

import { cn } from "@/lib/utils"

// pdf.js starts its worker from this URL: a wrapper that polyfills first.
pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

export type PreviewStatus = "rendering" | "ready" | "error"

interface Props {
  /** PDF bytes to show; a new Blob triggers a re-draw. */
  blob: Blob | null
  pageLabel: (page: number, total: number) => string
  onStatus?: (status: PreviewStatus, pages: number) => void
  /** Called with the first page's canvas after each completed draw. */
  onRendered?: (firstPage: HTMLCanvasElement) => void
  className?: string
}

/**
 * Draws every page of a PDF onto canvases with pdf.js. New pages are drawn
 * off-screen and swapped in at once, so editing never flashes an empty
 * preview, and a draw that finishes after a newer one started is discarded.
 */
export function PdfCanvasPreview({
  blob,
  pageLabel,
  onStatus,
  onRendered,
  className,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  // Loading task of the document currently on screen; destroying it frees the doc.
  const shownTask = useRef<PDFDocumentLoadingTask | null>(null)
  const shownPages = useRef(0)
  const generation = useRef(0)
  const [width, setWidth] = useState(0)
  const labelRef = useRef(pageLabel)
  const statusRef = useRef(onStatus)
  const renderedRef = useRef(onRendered)

  useEffect(() => {
    labelRef.current = pageLabel
    statusRef.current = onStatus
    renderedRef.current = onRendered
  })

  // Track the available width so pages are drawn crisp at any size.
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => {
      const next = Math.floor(entry.contentRect.width)
      setWidth((prev) => (Math.abs(prev - next) > 8 ? next : prev))
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!blob || width === 0) return
    const current = ++generation.current
    let cancelled = false

    async function draw() {
      statusRef.current?.("rendering", shownPages.current)
      try {
        const data = new Uint8Array(await blob!.arrayBuffer())
        const task = pdfjs.getDocument({ data })
        const doc = await task.promise
        if (cancelled || current !== generation.current) {
          void task.destroy()
          return
        }

        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        const canvases: HTMLCanvasElement[] = []
        for (let n = 1; n <= doc.numPages; n++) {
          const page = await doc.getPage(n)
          const base = page.getViewport({ scale: 1 })
          const viewport = page.getViewport({
            scale: (width / base.width) * dpr,
          })
          const canvas = document.createElement("canvas")
          canvas.width = Math.floor(viewport.width)
          canvas.height = Math.floor(viewport.height)
          canvas.style.width = "100%"
          canvas.style.height = "auto"
          canvas.className =
            "block rounded-sm bg-white shadow-md ring-1 ring-foreground/10"
          canvas.setAttribute("role", "img")
          canvas.setAttribute("aria-label", labelRef.current(n, doc.numPages))
          canvas.dataset.page = String(n)
          await page.render({ canvas, viewport }).promise
          if (cancelled || current !== generation.current) {
            void task.destroy()
            return
          }
          canvases.push(canvas)
        }

        const el = containerRef.current
        if (!el) {
          void task.destroy()
          return
        }
        el.replaceChildren(...canvases)
        el.dataset.pages = String(doc.numPages)
        void shownTask.current?.destroy()
        shownTask.current = task
        shownPages.current = doc.numPages
        statusRef.current?.("ready", doc.numPages)
        if (canvases[0]) renderedRef.current?.(canvases[0])
      } catch (err) {
        if (cancelled) return
        console.error("Preview failed", err)
        statusRef.current?.("error", 0)
      }
    }

    void draw()
    return () => {
      cancelled = true
    }
  }, [blob, width])

  useEffect(
    () => () => {
      void shownTask.current?.destroy()
    },
    []
  )

  return (
    <div
      ref={containerRef}
      data-testid="pdf-preview"
      className={cn("flex w-full flex-col gap-6", className)}
    />
  )
}
