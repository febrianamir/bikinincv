import { useSyncExternalStore } from "react"

/** Chromium's install event; not in the DOM typings. */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

/**
 * How this browser can install the app:
 * - `prompt`: Chromium browsers (Chrome, Edge, Samsung Internet…) show their
 *   own install dialog when asked.
 * - `ios`: iPhone and iPad install from the Share menu.
 * - `mac-safari`: Safari 17+ on macOS installs from File > Add to Dock.
 */
export type InstallMethod = "prompt" | "ios" | "mac-safari"

/** Running as the installed app rather than in a browser tab. */
const INSTALLED_QUERY =
  "(display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui), (display-mode: window-controls-overlay)"

let deferred: BeforeInstallPromptEvent | null = null
let installed = false
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

// Registered when the module loads, because the browser fires the event once,
// early, whichever page is open.
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    // Keeps the browser's own mini-infobar away; the page offers the button.
    event.preventDefault()
    deferred = event as BeforeInstallPromptEvent
    notify()
  })
  window.addEventListener("appinstalled", () => {
    deferred = null
    installed = true
    notify()
  })
  window.matchMedia(INSTALLED_QUERY).addEventListener("change", notify)
}

function runningInstalled() {
  return (
    window.matchMedia(INSTALLED_QUERY).matches ||
    (navigator as { standalone?: boolean }).standalone === true
  )
}

/** Browsers that can install but never fire `beforeinstallprompt`. */
function manualMethod(): InstallMethod | null {
  const ua = navigator.userAgent
  // iPadOS reports itself as a Mac; touch support gives it away.
  if (
    /iPhone|iPad|iPod/.test(ua) ||
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
  )
    return "ios"
  const safari = /Version\/(\d+)[\d.]* Safari\//.exec(ua)
  if (
    /Macintosh/.test(ua) &&
    safari &&
    Number(safari[1]) >= 17 &&
    !/Chrome|Chromium|Edg|Firefox|OPR/.test(ua)
  )
    return "mac-safari"
  return null
}

function getMethod(): InstallMethod | null {
  if (installed || runningInstalled()) return null
  if (deferred) return "prompt"
  return manualMethod()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** How the app can be installed here, or null (installed, or no support). */
export function useInstallMethod(): InstallMethod | null {
  return useSyncExternalStore(subscribe, getMethod, () => null)
}

/** Opens the browser's install dialog (method `prompt` only). */
export async function promptInstall(): Promise<"accepted" | "dismissed"> {
  const event = deferred
  if (!event) return "dismissed"
  await event.prompt()
  const { outcome } = await event.userChoice
  // An event can prompt only once; the browser may offer a new one later.
  deferred = null
  notify()
  return outcome
}
