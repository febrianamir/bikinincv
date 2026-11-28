import { useCallback, useEffect, useState } from "react"
import { Link, useParams } from "react-router"
import {
  ArrowLeftIcon,
  CheckIcon,
  CircleAlertIcon,
  DownloadIcon,
  EllipsisVerticalIcon,
  FileSearchIcon,
  SparklesIcon,
} from "lucide-react"
import { toast } from "sonner"

import { LanguageToggle } from "@/components/LanguageToggle"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { downloadResumePdf } from "@/features/pdf/render"
import { useSaveStatus } from "@/features/resume/persistence"
import { withSampleContent } from "@/features/resume/sample"
import { flushResumeStorage, useResumeStore } from "@/features/resume/store"
import { useI18n } from "@/i18n"
import { cn } from "@/lib/utils"

import { ContentPanel, type Update } from "./ContentPanel"
import { DesignPanel } from "./DesignPanel"
import { PreviewPane } from "./PreviewPane"

export function EditorPage() {
  const { id = "" } = useParams()
  const resume = useResumeStore((s) => s.resumes[id])
  const { t } = useI18n()

  if (!resume) {
    return (
      <main className="flex min-h-svh items-center justify-center bg-desk p-6">
        <Empty className="max-w-md bg-background">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileSearchIcon />
            </EmptyMedia>
            <EmptyTitle>{t.editor.notFoundTitle}</EmptyTitle>
            <EmptyDescription>{t.editor.notFoundBody}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild>
              <Link to="/cv">{t.editor.backToList}</Link>
            </Button>
          </EmptyContent>
        </Empty>
      </main>
    )
  }

  return <Editor id={id} />
}

function Editor({ id }: { id: string }) {
  const { t, locale } = useI18n()
  const resume = useResumeStore((s) => s.resumes[id])
  const updateResumeData = useResumeStore((s) => s.updateResumeData)
  const setPhoto = useResumeStore((s) => s.setPhoto)
  const changeTemplate = useResumeStore((s) => s.changeTemplate)

  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit")
  const [panel, setPanel] = useState<"content" | "design">("content")
  const [downloading, setDownloading] = useState(false)
  const [sampleOpen, setSampleOpen] = useState(false)

  const update: Update = useCallback(
    (recipe) => updateResumeData(id, recipe),
    [id, updateResumeData]
  )

  async function handleDownload() {
    setDownloading(true)
    try {
      flushResumeStorage()
      await downloadResumePdf(useResumeStore.getState().resumes[id])
    } catch (err) {
      console.error(err)
      toast.error(t.editor.downloadFailed)
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="flex h-svh flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-2 sm:gap-3 sm:px-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/cv" aria-label={t.editor.backToList}>
            <ArrowLeftIcon />
          </Link>
        </Button>
        <NameInput id={id} name={resume.name} />
        <SaveIndicator />
        <div className="ml-auto flex items-center gap-2">
          <LanguageToggle className="hidden md:flex" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label={t.common.moreActions}
              >
                <EllipsisVerticalIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuGroup>
                <DropdownMenuItem onSelect={() => setSampleOpen(true)}>
                  <SparklesIcon />
                  {t.editor.fillSample}
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="lg" onClick={handleDownload} disabled={downloading}>
            {downloading ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <DownloadIcon data-icon="inline-start" />
            )}
            <span className="hidden sm:inline">
              {downloading ? t.editor.downloading : t.editor.download}
            </span>
            <span className="sm:hidden">PDF</span>
          </Button>
        </div>
      </header>

      <Tabs
        value={mobileView}
        onValueChange={(v) => setMobileView(v as "edit" | "preview")}
        className="border-b px-4 py-2 lg:hidden"
      >
        <TabsList className="w-full">
          <TabsTrigger value="edit">{t.editor.tabEdit}</TabsTrigger>
          <TabsTrigger value="preview">{t.editor.tabPreview}</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(400px,480px)_1fr]">
        <aside
          aria-label={t.editor.tabEdit}
          className={cn(
            "min-h-0 overflow-y-auto border-r bg-muted/60",
            mobileView === "preview" && "hidden lg:block"
          )}
        >
          <Tabs
            value={panel}
            onValueChange={(v) => setPanel(v as "content" | "design")}
            className="gap-4 p-4"
          >
            <TabsList className="w-full">
              <TabsTrigger value="content">{t.editor.tabContent}</TabsTrigger>
              <TabsTrigger value="design">{t.editor.tabDesign}</TabsTrigger>
            </TabsList>
            <TabsContent value="content">
              <ContentPanel
                data={resume.data}
                photo={resume.photo}
                update={update}
                setPhoto={(photo) => setPhoto(id, photo)}
              />
            </TabsContent>
            <TabsContent value="design">
              <DesignPanel
                resume={resume}
                update={update}
                changeTemplate={(templateId) => changeTemplate(id, templateId)}
              />
            </TabsContent>
          </Tabs>
        </aside>
        <section
          aria-label={t.editor.tabPreview}
          className={cn(
            "min-h-0 overflow-y-auto bg-desk",
            mobileView === "edit" && "hidden lg:block"
          )}
        >
          <PreviewPane resume={resume} />
        </section>
      </div>

      <AlertDialog open={sampleOpen} onOpenChange={setSampleOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.editor.fillSampleTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.editor.fillSampleBody}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t.common.cancel}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                update(
                  (draft) =>
                    void Object.assign(
                      draft,
                      withSampleContent(resume.data, locale)
                    )
                )
              }
            >
              {t.editor.replace}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function NameInput({ id, name }: { id: string; name: string }) {
  const { t } = useI18n()
  const renameResume = useResumeStore((s) => s.renameResume)
  return (
    <Input
      aria-label={t.editor.nameLabel}
      value={name}
      onChange={(e) => renameResume(id, e.target.value)}
      onBlur={(e) =>
        !e.target.value.trim() && renameResume(id, t.common.untitled)
      }
      className="h-9 max-w-64 min-w-0 border-transparent bg-transparent font-semibold shadow-none hover:border-input focus-visible:border-ring"
    />
  )
}

function SaveIndicator() {
  const { t } = useI18n()
  const state = useSaveStatus((s) => s.state)
  const error = useSaveStatus((s) => s.error)

  useEffect(() => {
    if (state === "error") {
      toast.error(
        error === "quota" ? t.editor.quotaExceeded : t.editor.saveError,
        { id: "save-error" }
      )
    }
  }, [state, error, t])

  const label =
    state === "pending"
      ? t.editor.saving
      : state === "error"
        ? t.editor.saveFailed
        : t.editor.saved
  return (
    <span
      className={cn(
        "hidden items-center gap-1.5 text-sm whitespace-nowrap text-muted-foreground md:flex",
        state === "error" && "text-destructive"
      )}
      role="status"
      data-testid="save-status"
      data-state={state}
    >
      {state === "error" ? (
        <CircleAlertIcon className="size-4" aria-hidden />
      ) : state === "pending" ? (
        <Spinner />
      ) : (
        <CheckIcon className="size-4" aria-hidden />
      )}
      {label}
    </span>
  )
}
