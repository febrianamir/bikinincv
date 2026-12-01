import { lazy, Suspense, useEffect } from "react"
import { HashRouter, Route, Routes, useLocation } from "react-router"

import { ErrorBoundary } from "@/components/ErrorBoundary"
import { SiteLayout } from "@/components/SiteLayout"
import { Spinner } from "@/components/ui/spinner"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { UpdatePrompt } from "@/components/UpdatePrompt"
import { useDocumentLocale } from "@/i18n"
import { LandingPage } from "@/pages/LandingPage"
import { PrivacyPage, TermsPage } from "@/pages/LegalPages"
import { NotFoundPage } from "@/pages/NotFoundPage"

// Pages that use stored CVs load on demand: the editor pulls in react-pdf and
// pdf.js, and both pull in the store and its validation. The landing page
// stays light.
const EditorPage = lazy(() =>
  import("@/features/editor/EditorPage").then((m) => ({
    default: m.EditorPage,
  }))
)
const ResumeListPage = lazy(() =>
  import("@/pages/ResumeListPage").then((m) => ({ default: m.ResumeListPage }))
)

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function PageSpinner() {
  return (
    <div className="flex min-h-[50svh] items-center justify-center">
      <Spinner className="size-6" />
    </div>
  )
}

function FullPageSpinner() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-desk">
      <Spinner className="size-6" />
    </div>
  )
}

/** Routes inside an error boundary that resets whenever the page changes. */
function AppRoutes() {
  const { pathname } = useLocation()
  return (
    <ErrorBoundary key={pathname}>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<LandingPage />} />
          <Route
            path="cv"
            element={
              <Suspense fallback={<PageSpinner />}>
                <ResumeListPage />
              </Suspense>
            }
          />
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path="terms" element={<TermsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route
          path="cv/:id"
          element={
            <Suspense fallback={<FullPageSpinner />}>
              <EditorPage />
            </Suspense>
          }
        />
      </Routes>
    </ErrorBoundary>
  )
}

export function App() {
  useDocumentLocale()
  return (
    <TooltipProvider>
      {/* Hash routing works on any static host without rewrite rules. */}
      <HashRouter>
        <ScrollToTop />
        <AppRoutes />
      </HashRouter>
      <Toaster position="bottom-center" />
      <UpdatePrompt />
    </TooltipProvider>
  )
}

export default App
