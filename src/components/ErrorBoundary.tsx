import { Component, type ErrorInfo, type ReactNode } from "react"
import { TriangleAlertIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { useI18n } from "@/i18n"

const CHUNK_ERROR =
  /dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS/i
const RELOAD_FLAG = "bikinincv:chunk-reload"

/**
 * A lazily loaded page (editor, CV list) can fail to download, e.g. after a
 * new deploy replaced the old chunk files, or while the dev server re-bundles
 * dependencies. A reload fixes that. Reloads are limited to one per 10 seconds
 * so a failure that persists shows the error screen instead of looping.
 */
export function reloadOnceForChunkError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error)
  if (!CHUNK_ERROR.test(message)) return false
  const last = Number(sessionStorage.getItem(RELOAD_FLAG) ?? 0)
  if (Date.now() - last < 10_000) return false
  sessionStorage.setItem(RELOAD_FLAG, String(Date.now()))
  window.location.reload()
  return true
}

interface State {
  error: Error | null
}

/**
 * Catches render errors so a failure shows a recovery screen instead of a
 * blank page. Remount it (via `key`) to reset after navigation.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled render error", error, info.componentStack)
    reloadOnceForChunkError(error)
  }

  render() {
    if (this.state.error) return <CrashScreen error={this.state.error} />
    return this.props.children
  }
}

function CrashScreen({ error }: { error: Error }) {
  const { t } = useI18n()
  return (
    <main className="flex min-h-svh items-center justify-center bg-desk p-6">
      <Empty className="max-w-lg bg-background">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <TriangleAlertIcon />
          </EmptyMedia>
          <EmptyTitle>{t.crash.title}</EmptyTitle>
          <EmptyDescription>{t.crash.body}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={() => window.location.reload()}>
              {t.crash.reload}
            </Button>
            <Button variant="outline" asChild>
              {/* A plain link: the router may be part of what failed. */}
              <a href="#/cv">{t.editor.backToList}</a>
            </Button>
          </div>
          <details className="w-full text-left text-xs text-muted-foreground">
            <summary className="cursor-pointer">{t.crash.details}</summary>
            <p className="mt-2 break-words whitespace-pre-wrap">
              {error.name}: {error.message}
            </p>
          </details>
        </EmptyContent>
      </Empty>
    </main>
  )
}
