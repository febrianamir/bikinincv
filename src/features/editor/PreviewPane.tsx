import { useEffect, useState } from "react"
import { TriangleAlertIcon } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Spinner } from "@/components/ui/spinner"
import {
  PdfCanvasPreview,
  type PreviewStatus,
} from "@/features/pdf/PdfCanvasPreview"
import { renderResumePdf } from "@/features/pdf/render"
import { snapshotCanvas, useThumbnails } from "@/features/resume/thumbnails"
import type { Resume } from "@/features/resume/types"
import { useI18n } from "@/i18n"

const DEBOUNCE_MS = 350

/** Regenerates the PDF shortly after the resume stops changing. */
function usePdfBlob(resume: Resume) {
  const [blob, setBlob] = useState<Blob | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    const timer = setTimeout(
      async () => {
        try {
          const next = await renderResumePdf(resume)
          if (!cancelled) {
            setBlob(next)
            setFailed(false)
          }
        } catch (err) {
          console.error("PDF generation failed", err)
          if (!cancelled) setFailed(true)
        }
      },
      // Render the first preview immediately; debounce later edits.
      blob ? DEBOUNCE_MS : 0
    )
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
    // `blob` only decides the first delay; it must not retrigger rendering.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resume])

  return { blob, failed }
}

export function PreviewPane({ resume }: { resume: Resume }) {
  const { t, format, plural } = useI18n()
  const { blob, failed } = usePdfBlob(resume)
  const [status, setStatus] = useState<PreviewStatus>("rendering")
  const [pages, setPages] = useState(0)
  const setThumb = useThumbnails((s) => s.setThumb)

  const busy = !failed && (status === "rendering" || !blob)

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-4 px-4 py-6 sm:px-8 sm:py-8">
      <div
        className="flex h-6 items-center justify-between text-sm text-muted-foreground"
        aria-live="polite"
      >
        <span className="flex items-center gap-2">
          {busy ? (
            <>
              <Spinner />
              {t.editor.previewRendering}
            </>
          ) : null}
        </span>
        {pages > 0 ? (
          <span data-testid="page-count">{plural(t.editor.pages, pages)}</span>
        ) : null}
      </div>

      {failed || status === "error" ? (
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertDescription>{t.editor.previewError}</AlertDescription>
        </Alert>
      ) : null}

      <div className="relative">
        {!blob ? (
          <div className="aspect-[210/297] w-full rounded-sm bg-white shadow-md ring-1 ring-foreground/10" />
        ) : null}
        <PdfCanvasPreview
          blob={blob}
          pageLabel={(n, total) => format(t.editor.pageOf, { n, total })}
          onStatus={(s, n) => {
            setStatus(s)
            if (s === "ready") setPages(n)
          }}
          onRendered={(canvas) => setThumb(resume.id, snapshotCanvas(canvas))}
        />
      </div>
    </div>
  )
}
