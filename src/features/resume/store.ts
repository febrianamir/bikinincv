import { create } from "zustand"
import { persist } from "zustand/middleware"
import { produce, type Draft } from "immer"

import { createEmptyResumeData } from "./defaults"
import { applyTemplateStyles } from "./logic"
import { backupCorruptValue, createDebouncedStorage } from "./persistence"
import { resumeSchema } from "./schema"
import { STORAGE_KEY, STORAGE_VERSION } from "./store-keys"
import { getTemplate } from "./templates"
import type { Locale, Resume, ResumeData } from "./types"

export { STORAGE_KEY }

interface ResumeState {
  resumes: Record<string, Resume>
  createResume: (opts: {
    templateId: number
    locale: Locale
    name: string
  }) => string
  updateResumeData: (
    id: string,
    recipe: (draft: Draft<ResumeData>) => void
  ) => void
  renameResume: (id: string, name: string) => void
  setPhoto: (id: string, photo: string) => void
  changeTemplate: (id: string, templateId: number) => void
  duplicateResume: (id: string, nameSuffix: string) => string | null
  deleteResume: (id: string) => void
  importResumes: (resumes: Resume[]) => number
}

type Persisted = Pick<ResumeState, "resumes">

const storage = createDebouncedStorage<Persisted>(300)

function newId(): string {
  return crypto.randomUUID()
}

const now = () => new Date().toISOString()

/** Validates persisted/imported resumes; invalid ones are backed up and dropped. */
export function sanitizeResumes(input: unknown): Record<string, Resume> {
  const out: Record<string, Resume> = {}
  const values =
    input && typeof input === "object"
      ? Object.values(input as Record<string, unknown>)
      : []
  for (const value of values) {
    const parsed = resumeSchema.safeParse(value)
    if (parsed.success) {
      out[parsed.data.id] = parsed.data as Resume
    } else {
      backupCorruptValue(STORAGE_KEY, JSON.stringify(value))
    }
  }
  return out
}

export const useResumeStore = create<ResumeState>()(
  persist(
    (set, get) => {
      const patch = (id: string, fn: (r: Resume) => Resume) =>
        set((state) => {
          const current = state.resumes[id]
          if (!current) return state
          return {
            resumes: {
              ...state.resumes,
              [id]: { ...fn(current), updatedAt: now() },
            },
          }
        })

      return {
        resumes: {},

        createResume({ templateId, locale, name }) {
          const id = newId()
          const template = getTemplate(templateId)
          const timestamp = now()
          const resume: Resume = {
            id,
            name,
            templateId: template.id,
            data: createEmptyResumeData(template.styles, locale),
            photo: "",
            createdAt: timestamp,
            updatedAt: timestamp,
          }
          set((state) => ({ resumes: { ...state.resumes, [id]: resume } }))
          return id
        },

        updateResumeData(id, recipe) {
          patch(id, (r) => ({ ...r, data: produce(r.data, recipe) }))
        },

        renameResume(id, name) {
          patch(id, (r) => ({ ...r, name }))
        },

        setPhoto(id, photo) {
          patch(id, (r) => ({ ...r, photo }))
        },

        changeTemplate(id, templateId) {
          const template = getTemplate(templateId)
          patch(id, (r) => ({
            ...r,
            templateId: template.id,
            data: applyTemplateStyles(r.data, template.styles),
          }))
        },

        duplicateResume(id, nameSuffix) {
          const source = get().resumes[id]
          if (!source) return null
          const copyId = newId()
          const timestamp = now()
          set((state) => ({
            resumes: {
              ...state.resumes,
              [copyId]: {
                ...structuredClone(source),
                id: copyId,
                name: `${source.name} ${nameSuffix}`.trim(),
                createdAt: timestamp,
                updatedAt: timestamp,
              },
            },
          }))
          return copyId
        },

        deleteResume(id) {
          set((state) => {
            const next = { ...state.resumes }
            delete next[id]
            return { resumes: next }
          })
        },

        importResumes(resumes) {
          // Imported resumes always get fresh ids so they never overwrite
          // existing ones, even when importing the same backup twice.
          const additions: Record<string, Resume> = {}
          for (const r of resumes) {
            const id = newId()
            additions[id] = { ...r, id }
          }
          set((state) => ({ resumes: { ...state.resumes, ...additions } }))
          return resumes.length
        },
      }
    },
    {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      storage,
      partialize: (state) => ({ resumes: state.resumes }),
      // Version 1 is the first schema. Future versions add steps here.
      migrate: (persisted) => persisted as Persisted,
      merge: (persisted, current) => ({
        ...current,
        resumes: sanitizeResumes(
          (persisted as Partial<Persisted> | undefined)?.resumes
        ),
      }),
    }
  )
)

/** Writes any debounced change immediately (used before downloads/exports). */
export const flushResumeStorage = storage.flush

// Keep several open tabs in sync: when another tab saves, reload from storage.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY) {
      storage.cancel()
      void useResumeStore.persist.rehydrate()
    }
  })
}

export function sortedResumes(resumes: Record<string, Resume>): Resume[] {
  return Object.values(resumes).sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt)
  )
}
