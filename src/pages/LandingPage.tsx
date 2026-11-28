import { Link } from "react-router"
import {
  FileCheck2Icon,
  FilesIcon,
  HardDriveDownloadIcon,
  LockKeyholeIcon,
  PaletteIcon,
  ScanEyeIcon,
} from "lucide-react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import {
  getTemplate,
  TEMPLATES,
  templateThumbnailUrl,
} from "@/features/resume/templates"
import { useI18n } from "@/i18n"
import { scrollToSection } from "@/lib/scroll"

const FEATURE_ICONS = [
  FileCheck2Icon,
  ScanEyeIcon,
  LockKeyholeIcon,
  PaletteIcon,
  FilesIcon,
  HardDriveDownloadIcon,
]

export function LandingPage() {
  const { t, format } = useI18n()
  const l = t.landing

  return (
    <>
      {/* Hero: the CV page itself is the subject, laid out on a desk. */}
      <section className="overflow-hidden bg-desk">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:grid-cols-[1.05fr_1fr] md:py-24">
          <div className="flex flex-col items-start gap-6">
            <h1 className="text-5xl leading-[1.02] font-extrabold tracking-[-0.035em] sm:text-6xl lg:text-7xl">
              {l.heroTitle}
            </h1>
            <p className="max-w-[46ch] text-lg text-muted-foreground">
              {l.heroBody}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" asChild className="h-11 px-5 text-base">
                <Link to="/cv?new=1">{l.ctaPrimary}</Link>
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
            <p className="text-sm text-muted-foreground">{l.reassurance}</p>
          </div>
          <PaperStack />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <h2 className="max-w-[22ch] text-3xl font-bold tracking-tight sm:text-4xl">
          {l.problemTitle}
        </h2>
        <div className="mt-10 grid gap-10 sm:grid-cols-3">
          {l.problems.map((p) => (
            <div
              key={p.title}
              className="flex flex-col gap-2 border-l-2 border-brand pl-4"
            >
              <h3 className="text-lg font-semibold">{p.title}</h3>
              <p className="text-muted-foreground">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y bg-muted/50">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {l.featuresTitle}
          </h2>
          <div className="mt-10 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {l.features.map((f, i) => {
              const Icon = FEATURE_ICONS[i % FEATURE_ICONS.length]
              return (
                <div key={f.title} className="flex gap-4">
                  <Icon
                    className="mt-0.5 size-6 shrink-0 text-brand"
                    aria-hidden
                  />
                  <div className="flex flex-col gap-1">
                    <h3 className="font-semibold">{f.title}</h3>
                    <p className="text-muted-foreground">{f.body}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section
        id="templates"
        tabIndex={-1}
        className="mx-auto max-w-6xl scroll-mt-16 px-4 py-20 outline-none sm:px-6"
      >
        <div className="flex flex-col gap-2">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {l.templatesTitle}
          </h2>
          <p className="text-muted-foreground">{l.templatesBody}</p>
        </div>
        <ul className="mt-10 flex snap-x [scrollbar-width:thin] gap-5 overflow-x-auto pb-4">
          {TEMPLATES.map((template) => (
            <li key={template.id} className="w-52 shrink-0 snap-start sm:w-56">
              <Link
                to={`/cv?new=1&template=${template.id}`}
                className="group flex flex-col gap-3 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
              >
                <img
                  src={templateThumbnailUrl(template)}
                  alt={format(l.templateAlt, { n: template.id })}
                  loading="lazy"
                  className="aspect-[210/297] w-full rounded-sm bg-white object-cover object-top shadow-sm ring-1 ring-border transition-shadow group-hover:shadow-lg"
                />
                <span className="flex flex-col">
                  <span className="font-medium">
                    {format(t.templatePicker.templateN, { n: template.id })}
                  </span>
                  <span className="text-sm text-muted-foreground group-hover:text-foreground group-hover:underline">
                    {l.useTemplate}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-desk">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {l.stepsTitle}
          </h2>
          <ol className="mt-10 grid gap-10 sm:grid-cols-3">
            {l.steps.map((step, i) => (
              <li key={step.title} className="flex flex-col gap-3">
                <span
                  className="text-6xl leading-none font-extrabold tracking-tighter text-brand"
                  aria-hidden
                >
                  {i + 1}
                </span>
                <h3 className="text-lg font-semibold">{step.title}</h3>
                <p className="text-muted-foreground">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-16 px-4 py-20 sm:px-6 md:grid-cols-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            {l.audienceTitle}
          </h2>
          <ul className="mt-6 flex flex-col gap-3 text-lg">
            {l.audience.map((a) => (
              <li key={a} className="flex gap-3">
                <span
                  className="mt-2.5 size-2 shrink-0 rounded-full bg-brand"
                  aria-hidden
                />
                {a}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{l.faqTitle}</h2>
          <Accordion type="single" collapsible className="mt-4">
            {l.faq.map((item, i) => (
              <AccordionItem key={item.q} value={`faq-${i}`}>
                <AccordionTrigger className="text-base">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <section className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-20 sm:px-6 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-2">
            <h2 className="text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl">
              {l.finalTitle}
            </h2>
            <p className="text-lg text-muted-foreground">{l.finalBody}</p>
          </div>
          <Button size="lg" asChild className="h-11 px-5 text-base">
            <Link to="/cv?new=1">{l.ctaPrimary}</Link>
          </Button>
        </div>
      </section>
    </>
  )
}

/** Three real template pages fanned out like sheets on a desk. */
function PaperStack() {
  const pages = [getTemplate(3), getTemplate(5), getTemplate(1)]
  const placement = [
    "paper-fan-left -translate-x-[34%] -rotate-[7deg]",
    "paper-fan-right translate-x-[30%] rotate-[6deg] translate-y-[3%]",
    "paper-fan-center",
  ]
  return (
    <div
      className="relative mx-auto aspect-[4/4.2] w-full max-w-md"
      aria-hidden
    >
      {pages.map((template, i) => (
        <img
          key={template.id}
          src={templateThumbnailUrl(template)}
          alt=""
          className={`absolute inset-x-[18%] top-[2%] aspect-[210/297] w-[64%] rounded-[3px] bg-white object-cover object-top shadow-[0_1px_2px_rgb(0_0_0/0.08),0_12px_32px_-8px_rgb(26_26_26/0.25)] ${placement[i]}`}
        />
      ))}
    </div>
  )
}
