import { useEffect } from "react"
import { toast } from "sonner"
import { useRegisterSW } from "virtual:pwa-register/react"

import { useI18n } from "@/i18n"

const TOAST_ID = "app-update"
/** How often an open tab (or installed app) asks for a new version. */
const CHECK_EVERY = 60 * 60 * 1000

/**
 * Registers the service worker and, when a new version has been downloaded,
 * offers to reload into it. Nothing reloads on its own: CVs are saved as they
 * are edited, but swapping code under an open editor would still surprise.
 */
export function UpdatePrompt() {
  const { t } = useI18n()
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (!registration) return
      setInterval(() => {
        if (navigator.onLine) void registration.update()
      }, CHECK_EVERY)
    },
  })

  useEffect(() => {
    if (!needRefresh) return
    toast(t.update.ready, {
      id: TOAST_ID,
      duration: Infinity,
      action: {
        label: t.update.reload,
        onClick: () => void updateServiceWorker(true),
      },
      onDismiss: () => setNeedRefresh(false),
    })
  }, [needRefresh, setNeedRefresh, updateServiceWorker, t])

  return null
}
