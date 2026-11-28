import { create } from "zustand"
import { persist } from "zustand/middleware"

// Small JPEG snapshots of each CV's first page, captured from the editor's live
// preview and shown on the "My CVs" list. Kept apart from the CV data so they
// never bloat backups; a missing thumbnail just falls back to the template image.

const THUMB_WIDTH = 240

interface ThumbnailState {
  thumbs: Record<string, string>
  setThumb: (id: string, dataUrl: string) => void
  copyThumb: (fromId: string, toId: string) => void
  removeThumb: (id: string) => void
}

export const useThumbnails = create<ThumbnailState>()(
  persist(
    (set) => ({
      thumbs: {},
      setThumb: (id, dataUrl) =>
        set((s) => ({ thumbs: { ...s.thumbs, [id]: dataUrl } })),
      copyThumb: (fromId, toId) =>
        set((s) =>
          s.thumbs[fromId]
            ? { thumbs: { ...s.thumbs, [toId]: s.thumbs[fromId] } }
            : s
        ),
      removeThumb: (id) =>
        set((s) => {
          const next = { ...s.thumbs }
          delete next[id]
          return { thumbs: next }
        }),
    }),
    {
      name: "bikinincv:thumbnails",
      version: 1,
      // A full quota must never break the app over a cosmetic cache.
      storage: {
        getItem: (name) => {
          try {
            const raw = localStorage.getItem(name)
            return raw ? JSON.parse(raw) : null
          } catch {
            return null
          }
        },
        setItem: (name, value) => {
          try {
            localStorage.setItem(name, JSON.stringify(value))
          } catch {
            // Ignore: thumbnails are optional.
          }
        },
        removeItem: (name) => localStorage.removeItem(name),
      },
    }
  )
)

/** Scales a rendered preview page down to a compact JPEG data URL. */
export function snapshotCanvas(source: HTMLCanvasElement): string {
  const scale = THUMB_WIDTH / source.width
  const canvas = document.createElement("canvas")
  canvas.width = THUMB_WIDTH
  canvas.height = Math.round(source.height * scale)
  const ctx = canvas.getContext("2d")
  if (!ctx) return ""
  ctx.imageSmoothingQuality = "high"
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL("image/jpeg", 0.7)
}
