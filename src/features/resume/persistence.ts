import type { PersistStorage, StorageValue } from "zustand/middleware"
import { create } from "zustand"

// localStorage adapter for zustand's persist middleware:
// - writes are debounced so typing doesn't serialize the whole store per key
// - pending writes are flushed when the page is hidden or closed
// - unreadable JSON is moved aside instead of crashing the app
// - quota and other write errors are surfaced through useSaveStatus

export type SaveState = "idle" | "pending" | "saved" | "error"

interface SaveStatus {
  state: SaveState
  error: "quota" | "unknown" | null
  lastSavedAt: number | null
}

export const useSaveStatus = create<SaveStatus>(() => ({
  state: "idle",
  error: null,
  lastSavedAt: null,
}))

export const CORRUPT_PREFIX = "bikinincv:corrupt:"

function isQuotaError(err: unknown): boolean {
  return (
    err instanceof DOMException &&
    (err.name === "QuotaExceededError" ||
      err.name === "NS_ERROR_DOM_QUOTA_REACHED")
  )
}

export function backupCorruptValue(key: string, raw: string) {
  try {
    localStorage.setItem(`${CORRUPT_PREFIX}${key}:${Date.now()}`, raw)
  } catch {
    // Nothing more we can do; the app still starts with empty data.
  }
}

export function createDebouncedStorage<S>(delayMs = 300): PersistStorage<S> & {
  flush: () => void
  cancel: () => void
} {
  let timer: ReturnType<typeof setTimeout> | null = null
  let pending: { name: string; value: string } | null = null

  const write = () => {
    timer = null
    if (!pending) return
    const { name, value } = pending
    pending = null
    try {
      localStorage.setItem(name, value)
      useSaveStatus.setState({
        state: "saved",
        error: null,
        lastSavedAt: Date.now(),
      })
    } catch (err) {
      console.error("Failed to save to localStorage", err)
      useSaveStatus.setState({
        state: "error",
        error: isQuotaError(err) ? "quota" : "unknown",
      })
    }
  }

  const flush = () => {
    if (timer) clearTimeout(timer)
    write()
  }

  const cancel = () => {
    if (timer) clearTimeout(timer)
    timer = null
    pending = null
  }

  if (typeof window !== "undefined") {
    window.addEventListener("pagehide", flush)
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flush()
    })
  }

  return {
    getItem(name) {
      const raw = localStorage.getItem(name)
      if (raw === null) return null
      try {
        return JSON.parse(raw) as StorageValue<S>
      } catch {
        backupCorruptValue(name, raw)
        localStorage.removeItem(name)
        return null
      }
    },
    setItem(name, value) {
      pending = { name, value: JSON.stringify(value) }
      useSaveStatus.setState({ state: "pending" })
      if (timer) clearTimeout(timer)
      timer = setTimeout(write, delayMs)
    },
    removeItem(name) {
      cancel()
      localStorage.removeItem(name)
    },
    flush,
    cancel,
  }
}
