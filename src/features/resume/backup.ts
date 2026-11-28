import { BACKUP_FORMAT, backupSchema, resumeSchema } from "./schema"
import type { Resume } from "./types"

export interface BackupFile {
  format: typeof BACKUP_FORMAT
  version: 1
  exportedAt: string
  resumes: Resume[]
}

export function buildBackup(resumes: Resume[]): BackupFile {
  return {
    format: BACKUP_FORMAT,
    version: 1,
    exportedAt: new Date().toISOString(),
    resumes,
  }
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  // Give the browser a moment to start the download before revoking.
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export function downloadBackup(resumes: Resume[]) {
  const json = JSON.stringify(buildBackup(resumes), null, 2)
  const date = new Date().toISOString().slice(0, 10)
  downloadBlob(
    new Blob([json], { type: "application/json" }),
    `bikinincv-backup-${date}.json`
  )
}

export type ImportResult =
  | { ok: true; resumes: Resume[]; skipped: number }
  | { ok: false; reason: "invalid-json" | "invalid-format" | "empty" }

export function parseBackup(text: string): ImportResult {
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    return { ok: false, reason: "invalid-json" }
  }
  const file = backupSchema.safeParse(json)
  if (!file.success) return { ok: false, reason: "invalid-format" }

  const resumes: Resume[] = []
  let skipped = 0
  for (const item of file.data.resumes) {
    const parsed = resumeSchema.safeParse(item)
    if (parsed.success) resumes.push(parsed.data as Resume)
    else skipped++
  }
  if (resumes.length === 0) return { ok: false, reason: "empty" }
  return { ok: true, resumes, skipped }
}
