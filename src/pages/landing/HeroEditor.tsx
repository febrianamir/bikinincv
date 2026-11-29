import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react"
import { useNavigate } from "react-router"

import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { createEmptyResumeData } from "@/features/resume/defaults"
import { withSampleContent } from "@/features/resume/sample"
import { getTemplate, TEMPLATES } from "@/features/resume/templates"
import type { ResumeData } from "@/features/resume/types"
import { useI18n } from "@/i18n"
import { cn } from "@/lib/utils"

import { MiniSheet, type SheetTarget } from "./MiniSheet"

export const HERO_FORM_ID = "hero-editor"

/** The PDF's word for an ongoing date range, per CV language. */
const PRESENT = { en: "Present", id: "Sekarang" } as const

type Values = Record<SheetTarget, string>
const EMPTY: Values = {
  name: "",
  title: "",
  email: "",
  phone: "",
  location: "",
  summary: "",
}

/** Writes the hero's fields into CV data. */
function applyValues(data: ResumeData, values: Values, onlyFilled: boolean) {
  const pick = (v: string, fallback: string) =>
    onlyFilled && !v.trim() ? fallback : v.trim()
  data.header.name = pick(values.name, data.header.name)
  data.header.title = pick(values.title, data.header.title)
  data.header.email = pick(values.email, data.header.email)
  data.header.phone_number = pick(values.phone, data.header.phone_number)
  data.header.location = pick(values.location, data.header.location)
  data.summary.text = pick(values.summary, data.summary.text)
}

/**
 * State of the landing page's draft CV, shared by the hero editor and the
 * template strip further down the page.
 */
export function useHeroDraft() {
  const { t, locale } = useI18n()
  const navigate = useNavigate()
  const [values, setValues] = useState<Values>(EMPTY)
  const [templateId, setTemplateId] = useState(1)
  const typed = Object.values(values).some((v) => v.trim())

  /** Starts a CV from the draft; with nothing typed, opens the picker. */
  const start = useCallback(
    async (template = templateId) => {
      if (!typed) {
        navigate(`/cv?new=1&template=${template}`)
        return
      }
      // Loaded on demand so the landing page doesn't ship the store up front.
      const { useResumeStore } = await import("@/features/resume/store")
      const store = useResumeStore.getState()
      const id = store.createResume({
        templateId: template,
        locale,
        name: values.name.trim() || t.common.untitled,
      })
      store.updateResumeData(id, (draft) => applyValues(draft, values, false))
      navigate(`/cv/${id}`)
    },
    [templateId, typed, values, locale, navigate, t.common.untitled]
  )

  return { values, setValues, templateId, setTemplateId, typed, start }
}

export type HeroDraft = ReturnType<typeof useHeroDraft>

/**
 * A small working copy of the editor for the landing hero. Fields start
 * empty with the example CV as placeholders; whatever the visitor types
 * replaces the example on the sheet, and submitting the form starts a real
 * CV with it.
 */
export function HeroEditor({
  draft,
  className,
}: {
  draft: HeroDraft
  className?: string
}) {
  const { t, locale, format } = useI18n()
  const { values, setValues, templateId, setTemplateId } = draft
  const [focused, setFocused] = useState<SheetTarget | null>(null)
  // Until the visitor first touches the form, the frame rests on the name.
  const [touched, setTouched] = useState(false)
  const target = focused ?? (touched ? null : "name")

  const sample = useMemo(() => {
    const data = withSampleContent(
      createEmptyResumeData(getTemplate(templateId).styles, locale),
      locale
    )
    // The example's full title doesn't fit a narrow field; its current
    // position is the same person's shorter, real title.
    data.header.title = data.experience.experiences[0].position
    return data
  }, [templateId, locale])
  const data = useMemo(() => {
    const next = structuredClone(sample)
    applyValues(next, values, true)
    return next
  }, [sample, values])

  // The orange frame on the sheet follows the focused field.
  const stage = useRef<HTMLDivElement>(null)
  const targets = useRef<Partial<Record<SheetTarget, HTMLElement | null>>>({})
  const [frame, setFrame] = useState<DOMRect | null>(null)
  // Where the frame last sat, so it fades out in place and glides from there.
  const [lastFrame, setLastFrame] = useState<DOMRect | null>(null)
  if (frame && frame !== lastFrame) setLastFrame(frame)
  const shownFrame = frame ?? lastFrame
  const bind = useCallback(
    (key: SheetTarget) => (el: HTMLElement | null) => {
      targets.current[key] = el
    },
    []
  )
  const measure = useCallback(() => {
    const el = target ? targets.current[target] : null
    const box = stage.current?.getBoundingClientRect()
    if (!el || !box) return setFrame(null)
    const r = el.getBoundingClientRect()
    setFrame(new DOMRect(r.left - box.left, r.top - box.top, r.width, r.height))
  }, [target])
  useLayoutEffect(() => {
    measure()
    const box = stage.current
    if (!box) return
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    return () => observer.disconnect()
  }, [measure, data])

  function submit(event: FormEvent) {
    event.preventDefault()
    void draft.start()
  }

  const fields: {
    key: SheetTarget
    label: string
    type?: string
    /** Shown on phones too; the rest wait for a wider panel. */
    phone?: boolean
  }[] = [
    { key: "name", label: t.content.fullName, phone: true },
    { key: "title", label: t.content.jobTitle, phone: true },
    { key: "phone", label: t.content.phone, type: "tel" },
    { key: "email", label: t.content.email, type: "email" },
    { key: "location", label: t.content.location },
  ]
  const placeholder: Values = {
    name: sample.header.name,
    title: sample.header.title,
    email: sample.header.email,
    phone: sample.header.phone_number,
    location: sample.header.location,
    summary: sample.summary.text,
  }
  const handlers = (key: SheetTarget) => ({
    onFocus: () => {
      setFocused(key)
      setTouched(true)
    },
    onBlur: () => setFocused(null),
  })

  return (
    <div
      className={cn(
        "grid grid-rows-[auto_auto_minmax(0,1fr)] overflow-hidden rounded-t-2xl border border-b-0 bg-white shadow-[0_-1px_0_rgb(255_255_255),0_32px_64px_-40px_rgb(26_26_26/0.45)] md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] md:grid-rows-[auto_minmax(0,1fr)] xl:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]",
        className
      )}
    >
      {/* The app's top bar: the CV is named after whoever is typing. */}
      <div className="col-span-full flex h-12 items-center gap-2 border-b px-4">
        <span className="truncate text-sm font-semibold">
          {values.name.trim() || t.common.untitled}
        </span>
      </div>

      <Tabs
        defaultValue="content"
        className="min-h-0 gap-4 overflow-y-auto border-b p-4 md:border-r md:border-b-0"
      >
        <TabsList className="w-full">
          <TabsTrigger value="content">{t.editor.tabContent}</TabsTrigger>
          <TabsTrigger value="design">{t.editor.tabDesign}</TabsTrigger>
        </TabsList>
        {/* Kept mounted: the hero's "Create your CV" button submits this
            form, even while the Design tab is showing. */}
        <TabsContent
          value="content"
          forceMount
          className="data-[state=inactive]:hidden"
        >
          <form id={HERO_FORM_ID} onSubmit={submit} noValidate>
            <FieldGroup className="grid gap-3">
              {fields.map((f) => {
                const idle = f.key === "name" && !touched
                return (
                  <Field
                    key={f.key}
                    className={cn("gap-1.5", !f.phone && "max-md:hidden")}
                  >
                    <FieldLabel htmlFor={`hero-${f.key}`} className="text-xs">
                      {f.label}
                    </FieldLabel>
                    <div className="relative">
                      <Input
                        id={`hero-${f.key}`}
                        type={f.type ?? "text"}
                        autoComplete="off"
                        value={values[f.key]}
                        placeholder={placeholder[f.key]}
                        onChange={(e) =>
                          setValues((v) => ({ ...v, [f.key]: e.target.value }))
                        }
                        {...handlers(f.key)}
                        className={cn(
                          idle && "border-ring ring-3 ring-ring/50"
                        )}
                      />
                      {/* A resting caret invites typing without stealing
                          focus on load. */}
                      {idle ? (
                        <span
                          aria-hidden
                          className="caret-blink pointer-events-none absolute top-1/2 left-2.5 h-4 w-px -translate-y-1/2 bg-foreground"
                        />
                      ) : null}
                    </div>
                  </Field>
                )
              })}
              <Field className="gap-1.5 max-md:hidden">
                <FieldLabel htmlFor="hero-summary" className="text-xs">
                  {t.content.summaryText}
                </FieldLabel>
                <Textarea
                  id="hero-summary"
                  rows={4}
                  value={values.summary}
                  placeholder={placeholder.summary}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, summary: e.target.value }))
                  }
                  {...handlers("summary")}
                  className="min-h-0 resize-none"
                />
              </Field>
            </FieldGroup>
          </form>
        </TabsContent>
        <TabsContent value="design">
          <div
            role="radiogroup"
            aria-label={t.templatePicker.title}
            className="grid grid-cols-5 gap-2 md:grid-cols-1"
          >
            {TEMPLATES.map((tpl) => {
              const s = tpl.styles.resume_style
              const active = tpl.id === templateId
              return (
                <button
                  key={tpl.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setTemplateId(tpl.id)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 max-md:flex-col max-md:px-1",
                    active
                      ? "border-brand bg-brand/10"
                      : "hover:border-foreground/30"
                  )}
                >
                  <span
                    aria-hidden
                    className="size-4 shrink-0 rounded-full ring-1 ring-black/10"
                    style={{ backgroundColor: s.title_color }}
                  />
                  <span className="flex min-w-0 flex-col leading-tight">
                    <span className="font-medium max-md:sr-only">
                      {format(t.templatePicker.templateN, { n: tpl.id })}
                    </span>
                    <span
                      className="truncate text-xs text-muted-foreground max-md:hidden"
                      aria-hidden
                    >
                      {s.font_family}
                    </span>
                    <span className="text-xs font-medium md:hidden" aria-hidden>
                      {tpl.id}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </TabsContent>
      </Tabs>

      <div className="min-h-0 bg-desk px-4 pt-5 sm:px-8 sm:pt-7">
        <div ref={stage} className="relative mx-auto w-full max-w-[34rem]">
          <div className="shadow-[0_1px_2px_rgb(26_26_26/0.08),0_24px_48px_-24px_rgb(26_26_26/0.35)]">
            <MiniSheet data={data} present={PRESENT[locale]} bind={bind} />
          </div>
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute top-0 left-0 rounded-[3px] border-2 border-brand transition-[translate,width,height,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
              frame ? "opacity-100" : "opacity-0"
            )}
            style={
              shownFrame
                ? {
                    translate: `${shownFrame.x - 4}px ${shownFrame.y - 3}px`,
                    width: shownFrame.width + 8,
                    height: shownFrame.height + 6,
                  }
                : undefined
            }
          />
        </div>
      </div>
    </div>
  )
}
