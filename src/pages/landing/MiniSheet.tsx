import { LinkIcon, MailIcon, MapPinIcon, PhoneIcon } from "lucide-react"
import type { CSSProperties, ReactNode } from "react"

import {
  formatDateRange,
  normalizeUrl,
  parseDescription,
} from "@/features/resume/logic"
import type { FontFamily, ResumeData } from "@/features/resume/types"

/**
 * A lightweight HTML drawing of a CV page for the landing hero. It follows
 * the PDF template's layout, colours, fonts and spacing closely enough to
 * show a template, without loading the PDF engine on the landing page.
 *
 * Sizes are in PDF points scaled to the sheet's width (A4 is 595pt wide), so
 * the page keeps its proportions at any size.
 */

/** Elements the hero's fields point at. */
export type SheetTarget =
  "name" | "title" | "email" | "phone" | "location" | "summary"

const TERTIARY = "#969696"
const pt = (n: number) => `calc(var(--pt) * ${n})`
const px = (n: number) => pt(n * 0.75)

const FONT_STACK: Record<FontFamily, string> = {
  Roboto: 'Roboto, "Helvetica Neue", Arial, sans-serif',
  Inter: 'Inter, "Helvetica Neue", Arial, sans-serif',
  Arial: 'Arial, Arimo, "Liberation Sans", sans-serif',
  "Times New Roman": '"Times New Roman", Tinos, "Liberation Serif", serif',
}

interface Theme {
  text: string
  title: string
  underline: string
  grid: boolean
  sidebar: boolean
  present: string
}

export function MiniSheet({
  data,
  present,
  bind,
}: {
  data: ResumeData
  /** The "Present" word in the CV's language. */
  present: string
  /** Receives the elements the hero's fields point at. */
  bind: (target: SheetTarget) => (el: HTMLElement | null) => void
}) {
  const style = data.resume_style
  const columns = style.layout_config.columns
  const theme: Theme = {
    text: "#1a1a1a",
    title: style.title_color,
    underline: style.heading_underline_type,
    grid: true,
    sidebar: columns.length > 1,
    present,
  }
  const side = 72 * 0.005 * style.page_margin_percentage
  const sectionGap = px(0.3 * style.section_spacing_percentage)

  return (
    <div
      aria-hidden
      className="@container aspect-[210/297] w-full overflow-hidden bg-white select-none"
      style={{ backgroundColor: style.background_color }}
    >
      <div
        style={
          {
            "--pt": "calc(100cqw / 595.28)",
            padding: pt(side),
            fontFamily: FONT_STACK[style.font_family],
            fontSize: px(14),
            lineHeight: 20 / 14,
            color: theme.text,
          } as CSSProperties
        }
      >
        <Header data={data} theme={theme} bind={bind} />
        <div
          style={{
            display: "flex",
            columnGap: "7%",
            marginTop: px(40),
          }}
        >
          {columns.map((column, i) => (
            <div
              key={column.id}
              style={{
                width: style.layout_config.column_widths[i] ?? "100%",
                display: "flex",
                flexDirection: "column",
                rowGap: sectionGap,
              }}
            >
              {column.items.map((item) => (
                <Section
                  key={item.id}
                  id={item.id}
                  data={data}
                  theme={theme}
                  bind={bind}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Header({
  data,
  theme,
  bind,
}: {
  data: ResumeData
  theme: Theme
  bind: (target: SheetTarget) => (el: HTMLElement | null) => void
}) {
  const h = data.header
  const centered = h.header_style.layout_mode === "1column"
  const contacts: {
    icon: typeof PhoneIcon
    text: string
    target?: SheetTarget
  }[] = []
  if (h.phone_number)
    contacts.push({ icon: PhoneIcon, text: h.phone_number, target: "phone" })
  if (h.email) contacts.push({ icon: MailIcon, text: h.email, target: "email" })
  for (const link of h.links) {
    const text = link.display || normalizeUrl(link.href)
    if (text) contacts.push({ icon: LinkIcon, text })
  }
  if (h.location)
    contacts.push({ icon: MapPinIcon, text: h.location, target: "location" })

  return (
    <div
      style={{
        display: "flex",
        flexDirection: centered ? "column" : "row",
        alignItems: centered ? "center" : "flex-start",
        justifyContent: "space-between",
        rowGap: px(15),
      }}
    >
      <div
        style={{
          width: centered ? "100%" : "60%",
          textAlign: centered ? "center" : "left",
        }}
      >
        <div
          ref={bind("name")}
          style={{
            display: "inline-block",
            fontSize: px(28),
            fontWeight: 600,
            lineHeight: 1.2,
            overflowWrap: "anywhere",
          }}
        >
          {h.name}
        </div>
        <div>
          <span
            ref={bind("title")}
            style={{
              display: "inline-block",
              marginTop: px(4),
              fontSize: px(16),
              color: theme.title,
            }}
          >
            {h.title}
          </span>
        </div>
      </div>
      <div
        style={{
          width: centered ? "100%" : "35%",
          display: "flex",
          flexDirection: centered ? "row" : "column",
          flexWrap: "wrap",
          justifyContent: centered ? "center" : "flex-start",
          gap: centered ? `${px(10)} ${px(15)}` : px(6),
        }}
      >
        {contacts.map(({ icon: Icon, text, target }, i) => (
          <div
            key={i}
            style={{ display: "flex", alignItems: "center", gap: px(10) }}
          >
            <Icon
              style={{ width: px(16), height: px(16), flexShrink: 0 }}
              strokeWidth={2}
            />
            <span
              ref={target ? bind(target) : undefined}
              style={{ overflowWrap: "anywhere", minWidth: 0 }}
            >
              {text}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function Section({
  id,
  data,
  theme,
  bind,
}: {
  id: string
  data: ResumeData
  theme: Theme
  bind: (target: SheetTarget) => (el: HTMLElement | null) => void
}) {
  switch (id) {
    case "summary":
      return data.summary.style.is_visible ? (
        <Titled title={data.summary.title} theme={theme}>
          <div ref={bind("summary")}>
            <Description text={data.summary.text} />
          </div>
        </Titled>
      ) : null
    case "skills":
      return data.skill.style.is_visible ? (
        <Titled title={data.skill.title} theme={theme}>
          <Pairs
            theme={theme}
            rows={data.skill.skills.map((s) => [s.name, s.proficiency_level])}
          />
        </Titled>
      ) : null
    case "language":
      return data.language.style.is_visible ? (
        <Titled title={data.language.title} theme={theme}>
          <Pairs
            theme={theme}
            rows={data.language.languages.map((l) => [l.name, l.proficiency])}
          />
        </Titled>
      ) : null
    case "experience":
      return data.experience.style.is_visible ? (
        <Titled title={data.experience.title} theme={theme}>
          {data.experience.experiences.map((x, i) => (
            <Item
              key={i}
              first={i === 0}
              left={
                <span style={{ color: theme.title, fontWeight: 500 }}>
                  {x.position}
                </span>
              }
              right={formatDateRange(
                x.start_date,
                x.end_date,
                x.is_current,
                theme.present
              )}
              sub={x.company}
              text={x.description}
            />
          ))}
        </Titled>
      ) : null
    case "education":
      return data.education.style.is_visible ? (
        <Titled title={data.education.title} theme={theme}>
          {data.education.educations.map((x, i) => (
            <Item
              key={i}
              first={i === 0}
              left={
                <span style={{ color: TERTIARY }}>
                  {[
                    x.institution,
                    [x.degree, x.field].filter(Boolean).join(" "),
                  ]
                    .filter(Boolean)
                    .join(" - ")}
                </span>
              }
              right={formatDateRange(
                x.start_date,
                x.end_date,
                x.is_current,
                theme.present
              )}
              text={x.description}
            />
          ))}
        </Titled>
      ) : null
    case "certificate":
      return data.certificate.style.is_visible ? (
        <Titled title={data.certificate.title} theme={theme}>
          {data.certificate.certificates.map((x, i) => (
            <Item
              key={i}
              first={i === 0}
              left={
                <span style={{ color: theme.title, fontWeight: 500 }}>
                  {x.name}
                </span>
              }
              right={formatDateRange(
                x.start_date,
                x.end_date,
                x.no_expire,
                theme.present
              )}
              sub={x.issuer}
              text={x.description}
            />
          ))}
        </Titled>
      ) : null
    default:
      return null
  }
}

function Titled({
  title,
  theme,
  children,
}: {
  title: string
  theme: Theme
  children: ReactNode
}) {
  return (
    <div>
      <div
        style={{
          fontSize: px(16),
          fontWeight: 600,
          letterSpacing: pt(1),
          marginBottom: px(12),
          paddingBottom: px(6),
          borderBottom: `${px(1)} ${theme.underline} ${theme.text}`,
        }}
      >
        {title}
      </div>
      {children}
    </div>
  )
}

function Description({ text }: { text: string }) {
  return (
    <>
      {parseDescription(text).map((block, i) =>
        block.type === "p" ? (
          <p key={i} style={{ marginTop: i ? px(2) : 0 }}>
            {block.text}
          </p>
        ) : (
          <ul key={i} style={{ marginTop: i ? px(2) : 0 }}>
            {block.items.map((li, j) => (
              <li key={j} style={{ display: "flex" }}>
                <span style={{ width: px(18), paddingLeft: px(4) }}>•</span>
                <span style={{ flex: 1 }}>{li}</span>
              </li>
            ))}
          </ul>
        )
      )}
    </>
  )
}

function Pairs({ rows, theme }: { rows: string[][]; theme: Theme }) {
  const perRow = theme.sidebar ? 1 : 2
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${perRow}, 1fr)`,
        rowGap: px(10),
        columnGap: px(20),
      }}
    >
      {rows
        .filter(([name]) => name.trim())
        .map(([name, level], i) => (
          <div
            key={i}
            style={{
              display: "flex",
              justifyContent: "space-between",
              columnGap: px(20),
            }}
          >
            <span>{name}</span>
            <span style={{ color: TERTIARY, textAlign: "right" }}>{level}</span>
          </div>
        ))}
    </div>
  )
}

function Item({
  first,
  left,
  right,
  sub,
  text,
}: {
  first: boolean
  left: ReactNode
  right: string
  sub?: string
  text: string
}) {
  return (
    <div style={{ marginTop: first ? 0 : px(16) }}>
      <div style={{ display: "flex", columnGap: px(15) }}>
        <div style={{ flex: 1, minWidth: 0 }}>{left}</div>
        <span style={{ color: TERTIARY, flexShrink: 0, textAlign: "right" }}>
          {right}
        </span>
      </div>
      {sub ? <div style={{ color: TERTIARY }}>{sub}</div> : null}
      {text ? (
        <div style={{ marginTop: px(6) }}>
          <Description text={text} />
        </div>
      ) : null}
    </div>
  )
}
