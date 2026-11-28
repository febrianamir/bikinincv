import { pdf } from "@react-pdf/renderer"

import { downloadBlob } from "@/features/resume/backup"
import { safeFileName } from "@/features/resume/logic"
import type { Resume } from "@/features/resume/types"

import { fontSources } from "./font-sources"
import { registerFonts } from "./fonts"
import { ResumeDocument } from "./ResumeDocument"

registerFonts(fontSources)

// react-pdf shares font state between renders, so renders are serialized.
let queue: Promise<unknown> = Promise.resolve()

/**
 * Renders a resume to a PDF Blob, entirely in the browser. This is the single
 * entry point for both the live preview and the download, so what users see is
 * exactly what they get.
 */
export function renderResumePdf(resume: Resume): Promise<Blob> {
  const job = queue.then(() => pdf(<ResumeDocument resume={resume} />).toBlob())
  queue = job.catch(() => undefined)
  return job
}

export async function downloadResumePdf(resume: Resume) {
  const blob = await renderResumePdf(resume)
  downloadBlob(blob, `${safeFileName(resume.name)}.pdf`)
}
