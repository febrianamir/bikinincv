import { useMemo } from "react"
import { Link } from "react-router"
import { DownloadIcon } from "lucide-react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { InstallAppButton } from "@/components/InstallAppButton"
import { Button } from "@/components/ui/button"
import { createEmptyResumeData } from "@/features/resume/defaults"
import { withSampleContent } from "@/features/resume/sample"
import {
  getTemplate,
  TEMPLATES,
  templateThumbnailUrl,
} from "@/features/resume/templates"
import { useI18n } from "@/i18n"
import { scrollToSection } from "@/lib/scroll"
import { cn } from "@/lib/utils"

import {
  HERO_FORM_ID,
  HeroEditor,
  useHeroDraft,
  type HeroDraft,
} from "./landing/HeroEditor"

/** Shared page width; every section aligns to the same edges. */
const WRAP = "mx-auto w-full max-w-6xl px-4 sm:px-6"
const H2 = "text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl"
/** White paper on the desk, as the editor's own panels are drawn. */
const PAPER = "rounded-2xl border bg-white"
const SHEET_SHADOW =
  "shadow-[0_1px_2px_rgb(26_26_26/0.08),0_24px_48px_-28px_rgb(26_26_26/0.35)]"

export function LandingPage() {
  const { t } = useI18n()
  const l = t.landing
  const draft = useHeroDraft()

  return (
    // The whole page is the desk; content sits on white paper laid on it.
    <div className="bg-desk">
      {/* The page opens inside the product: a working editor, not a picture
          of one. On wide screens its panel runs past the content edge to the
          window's right side and down to the fold. */}
      <section className="overflow-hidden border-b">
        <div className="mx-auto grid max-w-6xl items-end gap-x-14 gap-y-10 px-4 pt-12 sm:px-6 md:pt-16 xl:mr-0 xl:max-w-none xl:grid-cols-[minmax(0,30rem)_minmax(0,1fr)] xl:pr-0 xl:pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))]">
          <div className="flex flex-col items-start gap-6 self-center pb-2 xl:pb-16">
            {/* 4.5rem, not larger: a wider copy column would shrink the
                sheet beside it below a readable size. */}
            <h1 className="text-5xl leading-[0.98] font-extrabold tracking-[-0.04em] sm:text-6xl xl:text-[4.5rem]">
              {l.heroTitle}
            </h1>
            <p className="max-w-[44ch] text-lg text-muted-foreground">
              {l.heroBody}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                type="submit"
                form={HERO_FORM_ID}
                size="lg"
                className="h-11 px-5 text-base"
              >
                {l.ctaPrimary}
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-11 px-5 text-base"
                onClick={() => scrollToSection("templates")}
              >
                {l.ctaSecondary}
              </Button>
            </div>
            {/* The install link sits with the reassurance, not with the two
                calls to action. It is absent inside the installed app. */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <p className="text-sm text-muted-foreground">{l.reassurance}</p>
              <InstallAppButton />
            </div>
          </div>
          <HeroEditor
            draft={draft}
            className="h-[36rem] sm:h-[40rem] md:h-[42rem] xl:h-[max(38rem,calc(100svh-8rem))] xl:rounded-tr-none xl:border-r-0"
          />
        </div>
      </section>

      {/* Problems, written up on a sheet in the CV's own section style. */}
      <section className={`${WRAP} grid gap-10 py-20 md:py-28 lg:grid-cols-12`}>
        <h2
          className={`${H2} max-w-[16ch] lg:sticky lg:top-24 lg:col-span-5 lg:self-start`}
        >
          {l.problemTitle}
        </h2>
        <div
          className={`${SHEET_SHADOW} flex flex-col gap-9 rounded-[3px] bg-white p-7 sm:p-10 lg:col-span-7`}
        >
          {l.problems.map((p) => (
            <div key={p.title} className="flex flex-col gap-3">
              <h3 className="border-b border-foreground pb-2 text-lg font-bold tracking-tight">
                {p.title}
              </h3>
              <p className="text-muted-foreground">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features, laid out like the editor's settings: a label column and
          a description column on one panel. */}
      <section className={`${WRAP} pb-20 md:pb-28`}>
        <h2 className={H2}>{l.featuresTitle}</h2>
        <dl className={`${PAPER} mt-10 divide-y`}>
          {l.features.map((f) => (
            <div
              key={f.title}
              className="grid gap-1 px-5 py-5 sm:grid-cols-[16rem_1fr] sm:gap-8 sm:px-7"
            >
              <dt className="font-bold tracking-tight">{f.title}</dt>
              <dd className="max-w-[60ch] text-muted-foreground">{f.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <TemplateStrip draft={draft} />

      <Steps />

      <section className={`${WRAP} grid gap-14 py-20 md:py-28 lg:grid-cols-12`}>
        <div className="lg:col-span-5">
          <h2 className={H2}>{l.audienceTitle}</h2>
          <ul className="mt-8 flex flex-col">
            {l.audience.map((a) => (
              <li
                key={a}
                className="border-t border-foreground/15 py-4 text-lg font-medium last:border-b"
              >
                {a}
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-7">
          <h2 className={H2}>{l.faqTitle}</h2>
          <Accordion
            type="single"
            collapsible
            className={`${PAPER} mt-8 px-5 sm:px-7`}
          >
            {l.faq.map((item, i) => (
              <AccordionItem key={item.q} value={`faq-${i}`}>
                <AccordionTrigger className="py-5 text-base font-semibold">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="max-w-[60ch] text-base text-muted-foreground">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* The close: one ink band, the page's only dark surface. */}
      <section className="bg-foreground text-background">
        <div
          className={`${WRAP} flex flex-col items-start gap-8 py-20 md:flex-row md:items-end md:justify-between md:py-24`}
        >
          <div className="flex flex-col gap-3">
            <h2 className="max-w-[18ch] text-4xl font-extrabold tracking-[-0.035em] sm:text-6xl">
              {l.finalTitle}
            </h2>
            <p className="text-lg text-background/70">{l.finalBody}</p>
          </div>
          <Button size="lg" asChild className="h-12 shrink-0 px-6 text-base">
            <Link to="/cv?new=1">{l.ctaPrimary}</Link>
          </Button>
        </div>
      </section>
    </div>
  )
}

/**
 * The five real template pages. When the visitor has typed details into
 * the hero, choosing a page here starts their CV with it straight away.
 */
function TemplateStrip({ draft }: { draft: HeroDraft }) {
  const { t, format } = useI18n()
  const l = t.landing
  return (
    <section
      id="templates"
      tabIndex={-1}
      className="scroll-mt-16 border-y bg-white/50 py-20 outline-none md:py-28"
    >
      <div className={`${WRAP} flex flex-col gap-3`}>
        <h2 className={H2}>{l.templatesTitle}</h2>
        <p className="max-w-[52ch] text-lg text-muted-foreground">
          {l.templatesBody}
        </p>
      </div>
      {/* Below xl the row scrolls edge to edge; at xl all five fit. */}
      <ul className="mt-12 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:thin] [scrollbar-color:var(--color-border)_transparent] gap-6 overflow-x-auto px-4 pb-6 sm:scroll-px-6 sm:px-6 xl:mx-auto xl:grid xl:max-w-6xl xl:grid-cols-5 xl:overflow-visible">
        {TEMPLATES.map((template) => {
          const current = template.id === draft.templateId
          return (
            <li
              key={template.id}
              className="w-56 shrink-0 snap-start xl:w-auto"
            >
              <Link
                to={`/cv?new=1&template=${template.id}`}
                onClick={(e) => {
                  if (!draft.typed) return
                  e.preventDefault()
                  void draft.start(template.id)
                }}
                className="group flex flex-col gap-4 rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
              >
                <img
                  src={templateThumbnailUrl(template)}
                  alt={format(l.templateAlt, { n: template.id })}
                  loading="lazy"
                  className={cn(
                    "aspect-[210/297] w-full rounded-[3px] bg-white object-cover object-top transition-[translate,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1",
                    SHEET_SHADOW,
                    current && "outline-2 outline-offset-4 outline-foreground"
                  )}
                />
                <span className="flex flex-col gap-0.5">
                  <span className="font-semibold">
                    {format(t.templatePicker.templateN, { n: template.id })}
                  </span>
                  <span className="text-sm text-muted-foreground underline-offset-4 group-hover:text-foreground group-hover:underline">
                    {l.useTemplate}
                  </span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** The three steps, each shown as the piece of the editor it happens in. */
function Steps() {
  const { t, locale } = useI18n()
  const l = t.landing
  const bullets = useMemo(() => {
    const data = withSampleContent(
      createEmptyResumeData(getTemplate(1).styles, locale),
      locale
    )
    return data.experience.experiences[0].description.split("\n").slice(0, 3)
  }, [locale])

  const fragments = [
    // 1. Pick a template: the Design tab's swatches.
    <div key="pick" className="flex flex-wrap gap-2">
      {TEMPLATES.map((tpl) => (
        <span
          key={tpl.id}
          className={cn(
            "flex size-11 items-center justify-center rounded-lg border",
            tpl.id === 1 && "border-brand bg-brand/10"
          )}
        >
          <span
            className="size-4 rounded-full ring-1 ring-black/10"
            style={{ backgroundColor: tpl.styles.resume_style.title_color }}
          />
        </span>
      ))}
    </div>,
    // 2. Fill in your details: a description field mid-edit.
    <div key="fill" className="flex w-full min-w-0 flex-col gap-1.5">
      <span className="text-xs font-medium">{t.content.descriptionLabel}</span>
      <span className="flex min-w-0 flex-col overflow-hidden rounded-md border border-ring bg-white px-2.5 py-2 text-sm ring-3 ring-ring/50">
        {bullets.map((b, i) => (
          <span key={i} className="truncate">
            {b}
            {i === bullets.length - 1 ? (
              <span className="caret-blink ml-px inline-block h-4 w-px translate-y-0.5 bg-foreground" />
            ) : null}
          </span>
        ))}
      </span>
    </div>,
    // 3. Download the PDF: the editor's download button beside the page.
    <div key="pdf" className="flex items-end gap-4">
      <img
        src={templateThumbnailUrl(getTemplate(1))}
        alt=""
        className={`${SHEET_SHADOW} aspect-[210/297] w-16 rounded-[2px] bg-white object-cover object-top`}
      />
      <span className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground">
        <DownloadIcon className="size-4" />
        {t.editor.download}
      </span>
    </div>,
  ]

  return (
    <section className={`${WRAP} py-20 md:py-28`}>
      <h2 className={H2}>{l.stepsTitle}</h2>
      <ol className="mt-10 grid gap-6 md:grid-cols-3">
        {l.steps.map((step, i) => (
          <li key={step.title} className={`${PAPER} flex min-w-0 flex-col`}>
            <div
              aria-hidden
              className="flex h-36 min-w-0 items-center overflow-hidden border-b bg-desk/40 px-5 sm:px-6"
            >
              {fragments[i]}
            </div>
            <div className="flex flex-col gap-2 p-5 sm:p-6">
              <h3 className="flex items-baseline gap-2.5 text-lg font-bold tracking-tight">
                <span className="text-muted-foreground tabular-nums">
                  {i + 1}.
                </span>
                {step.title}
              </h3>
              <p className="text-muted-foreground">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
