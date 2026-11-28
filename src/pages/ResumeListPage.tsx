import { useMemo, useRef, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router"
import {
  CopyIcon,
  DownloadIcon,
  EllipsisVerticalIcon,
  FileTextIcon,
  HardDriveIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
  UploadIcon,
} from "lucide-react"
import { toast } from "sonner"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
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
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { downloadBackup, parseBackup } from "@/features/resume/backup"
import {
  flushResumeStorage,
  sortedResumes,
  useResumeStore,
} from "@/features/resume/store"
import { getTemplate, templateThumbnailUrl } from "@/features/resume/templates"
import { TemplatePickerDialog } from "@/features/resume/TemplatePickerDialog"
import { useThumbnails } from "@/features/resume/thumbnails"
import type { Resume } from "@/features/resume/types"
import { relativeTime, useI18n } from "@/i18n"

export function ResumeListPage() {
  const { t, locale, format, plural } = useI18n()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const resumesById = useResumeStore((s) => s.resumes)
  const createResume = useResumeStore((s) => s.createResume)
  const resumes = useMemo(() => sortedResumes(resumesById), [resumesById])

  const pickerOpen = params.get("new") === "1"
  const preselected = Number(params.get("template")) || undefined
  const setPickerOpen = (open: boolean) => {
    const next = new URLSearchParams(params)
    if (open) next.set("new", "1")
    else {
      next.delete("new")
      next.delete("template")
    }
    setParams(next, { replace: true })
  }

  const [renaming, setRenaming] = useState<Resume | null>(null)
  const [deleting, setDeleting] = useState<Resume | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  function handleCreate(templateId: number) {
    const id = createResume({ templateId, locale, name: t.common.untitled })
    navigate(`/cv/${id}`)
  }

  function handleExport() {
    if (resumes.length === 0) {
      toast.info(t.list.nothingToExport)
      return
    }
    flushResumeStorage()
    downloadBackup(resumes)
    toast.success(t.list.exported)
  }

  async function handleImportFile(file: File) {
    const result = parseBackup(await file.text())
    if (!result.ok) {
      const messages = {
        "invalid-json": t.list.importInvalidJson,
        "invalid-format": t.list.importInvalidFormat,
        empty: t.list.importEmpty,
      }
      toast.error(messages[result.reason])
      return
    }
    const count = useResumeStore.getState().importResumes(result.resumes)
    toast.success(plural(t.list.imported, count), {
      description: result.skipped
        ? plural(t.list.importSkipped, result.skipped)
        : undefined,
    })
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight">{t.list.title}</h1>
          <p className="text-muted-foreground">{t.list.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="lg">
                <HardDriveIcon data-icon="inline-start" />
                {t.list.backup}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuGroup>
                <DropdownMenuItem onSelect={handleExport}>
                  <DownloadIcon />
                  {t.list.exportBackup}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => fileInput.current?.click()}>
                  <UploadIcon />
                  {t.list.importBackup}
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            tabIndex={-1}
            aria-label={t.list.importBackup}
            data-testid="import-input"
            onChange={(e) => {
              const file = e.target.files?.[0]
              e.target.value = ""
              if (file) void handleImportFile(file)
            }}
          />
          <Button size="lg" onClick={() => setPickerOpen(true)}>
            <PlusIcon data-icon="inline-start" />
            {t.list.create}
          </Button>
        </div>
      </div>

      {resumes.length === 0 ? (
        <Empty className="border border-dashed bg-desk/50 py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileTextIcon />
            </EmptyMedia>
            <EmptyTitle>{t.list.emptyTitle}</EmptyTitle>
            <EmptyDescription>{t.list.emptyBody}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button size="lg" onClick={() => setPickerOpen(true)}>
              <PlusIcon data-icon="inline-start" />
              {t.list.create}
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <ul
          className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4"
          aria-label={t.list.title}
        >
          {resumes.map((resume) => (
            <li key={resume.id}>
              <ResumeTile
                resume={resume}
                updatedLabel={format(t.list.updated, {
                  time: relativeTime(resume.updatedAt, locale, t.time.justNow),
                })}
                onRename={() => setRenaming(resume)}
                onDelete={() => setDeleting(resume)}
              />
            </li>
          ))}
        </ul>
      )}

      <Alert>
        <HardDriveIcon />
        <AlertTitle>{t.list.storageNoteTitle}</AlertTitle>
        <AlertDescription>{t.list.storageNote}</AlertDescription>
      </Alert>

      <TemplatePickerDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        initialTemplateId={preselected}
        confirmLabel={t.templatePicker.confirmCreate}
        onConfirm={handleCreate}
      />
      <RenameDialog resume={renaming} onClose={() => setRenaming(null)} />
      <DeleteDialog resume={deleting} onClose={() => setDeleting(null)} />
    </div>
  )
}

function ResumeTile({
  resume,
  updatedLabel,
  onRename,
  onDelete,
}: {
  resume: Resume
  updatedLabel: string
  onRename: () => void
  onDelete: () => void
}) {
  const { t } = useI18n()
  const duplicateResume = useResumeStore((s) => s.duplicateResume)
  const thumb = useThumbnails((s) => s.thumbs[resume.id])
  const copyThumb = useThumbnails((s) => s.copyThumb)
  const template = getTemplate(resume.templateId)

  return (
    <article className="group flex flex-col gap-3" data-testid="resume-tile">
      <Link
        to={`/cv/${resume.id}`}
        className="block aspect-[210/297] overflow-hidden rounded-md bg-white shadow-sm ring-1 ring-border transition-shadow outline-none group-hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/60"
        aria-label={`${t.common.open} ${resume.name}`}
      >
        <img
          src={thumb ?? templateThumbnailUrl(template)}
          alt=""
          loading="lazy"
          className="size-full object-cover object-top"
        />
      </Link>
      <div className="flex items-start gap-2">
        <div className="flex min-w-0 flex-1 flex-col">
          <Link
            to={`/cv/${resume.id}`}
            className="truncate font-semibold hover:underline"
          >
            {resume.name}
          </Link>
          <span className="truncate text-sm text-muted-foreground">
            {updatedLabel}
          </span>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`${t.common.moreActions}: ${resume.name}`}
            >
              <EllipsisVerticalIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              <DropdownMenuItem onSelect={onRename}>
                <PencilIcon />
                {t.common.rename}
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => {
                  const copyId = duplicateResume(resume.id, t.common.copySuffix)
                  if (copyId) copyThumb(resume.id, copyId)
                }}
              >
                <CopyIcon />
                {t.common.duplicate}
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem variant="destructive" onSelect={onDelete}>
                <Trash2Icon />
                {t.common.delete}
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </article>
  )
}

function RenameDialog({
  resume,
  onClose,
}: {
  resume: Resume | null
  onClose: () => void
}) {
  return (
    <Dialog open={resume !== null} onOpenChange={(open) => !open && onClose()}>
      {resume ? (
        <RenameForm key={resume.id} resume={resume} onClose={onClose} />
      ) : null}
    </Dialog>
  )
}

function RenameForm({
  resume,
  onClose,
}: {
  resume: Resume
  onClose: () => void
}) {
  const { t } = useI18n()
  const renameResume = useResumeStore((s) => s.renameResume)
  const [name, setName] = useState(resume.name)
  return (
    <DialogContent aria-describedby={undefined}>
      <form
        className="flex flex-col gap-6"
        onSubmit={(e) => {
          e.preventDefault()
          renameResume(resume.id, name.trim() || t.common.untitled)
          onClose()
        }}
      >
        <DialogHeader>
          <DialogTitle>{t.list.renameTitle}</DialogTitle>
        </DialogHeader>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="rename-input">{t.list.nameLabel}</FieldLabel>
            <Input
              id="rename-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </Field>
        </FieldGroup>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            {t.common.cancel}
          </Button>
          <Button type="submit">{t.common.save}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  )
}

function DeleteDialog({
  resume,
  onClose,
}: {
  resume: Resume | null
  onClose: () => void
}) {
  const { t, format } = useI18n()
  const deleteResume = useResumeStore((s) => s.deleteResume)
  const removeThumb = useThumbnails((s) => s.removeThumb)
  return (
    <AlertDialog
      open={resume !== null}
      onOpenChange={(open) => !open && onClose()}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t.list.deleteTitle}</AlertDialogTitle>
          <AlertDialogDescription>
            {format(t.list.deleteBody, { name: resume?.name ?? "" })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t.common.cancel}</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() => {
              if (resume) {
                deleteResume(resume.id)
                removeThumb(resume.id)
              }
              onClose()
            }}
          >
            {t.common.delete}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
