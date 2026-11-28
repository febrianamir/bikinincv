import { useState } from "react"
import { CheckIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useI18n } from "@/i18n"
import { cn } from "@/lib/utils"

import { TEMPLATES, templateThumbnailUrl } from "./templates"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Template preselected when the dialog opens. */
  initialTemplateId?: number
  /** Marks the template the CV already uses (editor only). */
  currentTemplateId?: number
  confirmLabel: string
  onConfirm: (templateId: number) => void
}

export function TemplatePickerDialog(props: Props) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      {/* Remount the body each time it opens so the selection resets. */}
      {props.open ? <PickerBody {...props} /> : null}
    </Dialog>
  )
}

function PickerBody({
  initialTemplateId,
  currentTemplateId,
  confirmLabel,
  onConfirm,
}: Props) {
  const { t, format } = useI18n()
  const [selected, setSelected] = useState(
    initialTemplateId ?? currentTemplateId ?? TEMPLATES[0].id
  )

  return (
    <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-3xl">
      <DialogHeader>
        <DialogTitle>{t.templatePicker.title}</DialogTitle>
        <DialogDescription>{t.templatePicker.description}</DialogDescription>
      </DialogHeader>

      <div
        role="radiogroup"
        aria-label={t.templatePicker.title}
        className="grid grid-cols-2 gap-4 sm:grid-cols-3"
      >
        {TEMPLATES.map((template) => {
          const isSelected = template.id === selected
          const label = format(t.templatePicker.templateN, { n: template.id })
          return (
            <button
              key={template.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={label}
              onClick={() => setSelected(template.id)}
              onDoubleClick={() => onConfirm(template.id)}
              className="group flex flex-col gap-2 rounded-lg text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span
                className={cn(
                  "relative block aspect-[210/297] overflow-hidden rounded-md bg-white ring-1 ring-border transition-shadow",
                  isSelected
                    ? "ring-3 ring-primary"
                    : "group-hover:ring-foreground/30"
                )}
              >
                <img
                  src={templateThumbnailUrl(template)}
                  alt=""
                  loading="lazy"
                  className="size-full object-cover object-top"
                />
                {isSelected ? (
                  <span className="absolute top-2 right-2 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <CheckIcon className="size-4" aria-hidden />
                  </span>
                ) : null}
              </span>
              <span className="flex items-center gap-2 text-sm font-medium">
                {label}
                {template.id === currentTemplateId ? (
                  <Badge variant="secondary">{t.templatePicker.current}</Badge>
                ) : null}
              </span>
            </button>
          )
        })}
      </div>

      <DialogFooter>
        <Button onClick={() => onConfirm(selected)}>{confirmLabel}</Button>
      </DialogFooter>
    </DialogContent>
  )
}
