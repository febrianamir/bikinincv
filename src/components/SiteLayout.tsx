import { Outlet } from "react-router"

import { useI18n } from "@/i18n"

import { SiteFooter } from "./SiteFooter"
import { SiteHeader } from "./SiteHeader"

/** Layout for content pages (landing, list, legal). The editor has its own. */
export function SiteLayout() {
  const { t } = useI18n()
  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-background px-3 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t.nav.skipToContent}
      </a>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  )
}
