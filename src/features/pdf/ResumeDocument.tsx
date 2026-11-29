import { Document, Image, Link, Page, Text, View } from "@react-pdf/renderer"
import type { ReactNode } from "react"

import {
  contrastText,
  formatDateRange,
  normalizeUrl,
  parseDescription,
} from "@/features/resume/logic"
import type {
  ColumnItem,
  Locale,
  Resume,
  ResumeData,
} from "@/features/resume/types"

import { PDF_FONT_FAMILY } from "./fonts"
import { PdfIcon, type PdfIconName } from "./icons"

// The visual spec comes from the original Chrome template (asset/template/resume.tmpl).
// That template was written in CSS pixels; PDF units are points (1px = 0.75pt).
const px = (n: number) => n * 0.75

const A4_WIDTH = 595.28
const TERTIARY = "#969696"
const BASE_SIZE = px(14)
const LINE_HEIGHT = 20 / 14

const PDF_LABELS: Record<Locale, { present: string; degreeIn: string }> = {
  en: { present: "Present", degreeIn: " in " },
  id: { present: "Sekarang", degreeIn: " " },
}

interface Theme {
  text: string
  title: string
  underline: "solid" | "dashed" | "dotted"
  sectionGap: number
  inTwoColumns: boolean
  labels: (typeof PDF_LABELS)[Locale]
}

export function pageMargins(pagePct: number) {
  // Original: 0.005in × pct on the sides/top, 0.007in × pct at the bottom.
  return { side: 72 * 0.005 * pagePct, bottom: 72 * 0.007 * pagePct }
}

export function ResumeDocument({ resume }: { resume: Resume }) {
  const data = resume.data
  const style = data.resume_style
  const margins = pageMargins(style.page_margin_percentage)
  const contentWidth = A4_WIDTH - margins.side * 2
  const columns = style.layout_config.columns
  const theme: Theme = {
    text: contrastText(style.background_color),
    title: style.title_color,
    underline: style.heading_underline_type,
    sectionGap: px(0.3 * style.section_spacing_percentage),
    inTwoColumns: columns.length > 1,
    labels: PDF_LABELS[style.content_language],
  }

  return (
    <Document
      title={resume.name}
      author={data.header.name || undefined}
      subject={data.header.title || undefined}
      creator="BikininCV"
      producer="BikininCV"
      language={style.content_language}
    >
      <Page
        size="A4"
        style={{
          backgroundColor: style.background_color,
          color: theme.text,
          fontFamily: PDF_FONT_FAMILY[style.font_family],
          fontSize: BASE_SIZE,
          lineHeight: LINE_HEIGHT,
          paddingTop: margins.side,
          paddingLeft: margins.side,
          paddingRight: margins.side,
          paddingBottom: margins.bottom,
        }}
      >
        <Header data={data} photo={resume.photo} theme={theme} />

        <View style={{ flexDirection: "row", columnGap: contentWidth * 0.07 }}>
          {columns.map((column, idx) => (
            <View
              key={column.id}
              style={{
                width: style.layout_config.column_widths[idx] ?? "100%",
                // Space sections with a gap, not a margin on each section:
                // react-pdf counts a block's bottom margin when deciding if it
                // fits, so a section ending near the page bottom would be
                // moved whole to the next page instead of splitting there.
                rowGap: theme.sectionGap,
              }}
            >
              {column.items.map((item) => (
                <SectionSwitch
                  key={item.id}
                  item={item}
                  data={data}
                  theme={theme}
                />
              ))}
            </View>
          ))}
        </View>

        {style.with_watermark && (
          <Watermark
            color={theme.text}
            side={margins.side}
            bottom={Math.max(margins.bottom / 2 - px(10), 4)}
          />
        )}
      </Page>
    </Document>
  )
}

/* ---------------------------------- Header --------------------------------- */

function Header({
  data,
  photo,
  theme,
}: {
  data: ResumeData
  photo: string
  theme: Theme
}) {
  const { header } = data
  const centered = header.header_style.layout_mode === "1column"
  const showIcons = data.resume_style.with_contact_icons
  const photoSize = px(110)
  const radius =
    (photoSize * header.header_style.profile_image_corners * 0.5) / 100

  const contacts: { icon: PdfIconName; text: string; href?: string }[] = []
  if (header.phone_number)
    contacts.push({ icon: "phone", text: header.phone_number })
  if (header.email)
    contacts.push({
      icon: "mail",
      text: header.email,
      href: `mailto:${header.email.trim()}`,
    })
  for (const link of header.links) {
    const text = link.display || link.href
    if (text)
      contacts.push({
        icon: "link",
        text,
        href: normalizeUrl(link.href) || undefined,
      })
  }
  if (header.location) contacts.push({ icon: "map-pin", text: header.location })
  if (header.birth_date)
    contacts.push({ icon: "cake", text: header.birth_date })
  if (header.gender) contacts.push({ icon: "gender", text: header.gender })
  if (header.religion) contacts.push({ icon: "book", text: header.religion })

  const hasIdentity = header.name || header.title || photo
  if (!hasIdentity && contacts.length === 0) return null

  const identity = (
    <View
      style={
        centered
          ? {
              width: "100%",
              flexDirection: "column",
              alignItems: "center",
              rowGap: px(15),
            }
          : {
              width: "60%",
              flexDirection: "row",
              alignItems: "flex-start",
              columnGap: px(20),
            }
      }
    >
      {photo ? (
        <Image
          src={photo}
          style={{
            width: photoSize,
            height: photoSize,
            borderRadius: radius,
            objectFit: "cover",
          }}
        />
      ) : null}
      <View style={centered ? { alignItems: "center" } : { flexShrink: 1 }}>
        {header.name ? (
          <Text
            style={{
              fontSize: px(28),
              fontWeight: 600,
              lineHeight: 1.2,
              paddingTop: px(3),
              marginBottom: px(10),
              textAlign: centered ? "center" : "left",
            }}
          >
            {header.name}
          </Text>
        ) : null}
        {header.title ? (
          <Text
            style={{
              fontSize: px(16),
              lineHeight: 21 / 16,
              color: theme.title,
              textAlign: centered ? "center" : "left",
            }}
          >
            {header.title}
          </Text>
        ) : null}
      </View>
    </View>
  )

  const contactList = contacts.length ? (
    <View
      style={
        centered
          ? {
              width: "100%",
              marginTop: px(15),
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "center",
              rowGap: px(10),
              columnGap: showIcons ? px(15) : 0,
            }
          : { width: "35%", flexDirection: "column", rowGap: px(6) }
      }
    >
      {contacts.map((c, i) => (
        <View
          key={i}
          style={{ flexDirection: "row", alignItems: "center" }}
          wrap={false}
        >
          {showIcons ? (
            <View style={{ marginRight: px(10) }}>
              <PdfIcon name={c.icon} size={px(18)} color={theme.text} />
            </View>
          ) : null}
          {c.href ? (
            <Link
              src={c.href}
              style={{ color: theme.text, textDecoration: "none" }}
            >
              {c.text}
            </Link>
          ) : (
            <Text>{c.text}</Text>
          )}
          {centered && !showIcons && i < contacts.length - 1 ? (
            <Text style={{ marginHorizontal: px(10) }}>|</Text>
          ) : null}
        </View>
      ))}
    </View>
  ) : null

  return (
    <View
      style={{
        marginBottom: px(40),
        flexDirection: centered ? "column" : "row",
        alignItems: centered ? "center" : "flex-start",
        justifyContent: centered ? "flex-start" : "space-between",
      }}
    >
      {hasIdentity ? (
        identity
      ) : (
        <View style={{ width: centered ? "100%" : "60%" }} />
      )}
      {contactList}
    </View>
  )
}

/* --------------------------------- Sections -------------------------------- */

function SectionSwitch({
  item,
  data,
  theme,
}: {
  item: ColumnItem
  data: ResumeData
  theme: Theme
}) {
  switch (item.id) {
    case "summary":
      return <SummarySection data={data} theme={theme} />
    case "skills":
      return <SkillSection data={data} theme={theme} />
    case "experience":
      return <ExperienceSection data={data} theme={theme} />
    case "education":
      return <EducationSection data={data} theme={theme} />
    case "language":
      return <LanguageSection data={data} theme={theme} />
    case "certificate":
      return <CertificateSection data={data} theme={theme} />
    default:
      return null
  }
}

/**
 * A titled section made of flat "entries" (rows, bullets, item headers). The
 * title is glued to the first entry in an unbreakable block so a heading can
 * never be stranded at the bottom of a page; the remaining entries flow and
 * break between pages normally.
 */
function Section({
  title,
  theme,
  entries,
}: {
  title: string
  theme: Theme
  entries: ReactNode[]
}) {
  if (entries.length === 0) return null
  const [lead, ...rest] = entries
  return (
    <View>
      <View wrap={false}>
        <Text
          style={{
            fontSize: px(16),
            // The original used 2px tracking; above ~1pt, text extractors (and
            // so ATS software) read headings as "S U M M A R Y".
            letterSpacing: 1,
            fontWeight: 600,
            marginBottom: px(12),
            paddingBottom: px(6),
            borderBottomWidth: px(1),
            borderBottomStyle: theme.underline,
            borderBottomColor: theme.text,
          }}
        >
          {title}
        </Text>
        {lead}
      </View>
      {rest}
    </View>
  )
}

/** Paragraphs and bullet rows of a free-text description, as flat entries. */
function descriptionEntries(
  text: string,
  theme: Theme,
  key: string,
  firstGap = px(6)
): ReactNode[] {
  const out: ReactNode[] = []
  parseDescription(text).forEach((block, i) => {
    const marginTop = i === 0 ? firstGap : px(2)
    if (block.type === "p") {
      out.push(
        <Text key={`${key}-p${i}`} style={{ marginTop }}>
          {block.text}
        </Text>
      )
    } else {
      block.items.forEach((li, j) =>
        out.push(
          <BulletRow
            key={`${key}-b${i}-${j}`}
            theme={theme}
            marginTop={j === 0 ? marginTop : 0}
          >
            {li}
          </BulletRow>
        )
      )
    }
  })
  return out
}

function BulletRow({
  children,
  theme,
  marginTop = 0,
}: {
  children: ReactNode
  theme: Theme
  marginTop?: number
}) {
  return (
    <View style={{ flexDirection: "row", marginTop }} wrap={false}>
      <Text style={{ width: px(18), paddingLeft: px(4), color: theme.text }}>
        •
      </Text>
      <Text style={{ flex: 1 }}>{children}</Text>
    </View>
  )
}

function ItemHead({
  left,
  right,
  sub,
  marginTop,
}: {
  left: ReactNode
  right: string
  sub?: string
  marginTop: number
}) {
  return (
    <View wrap={false} style={{ marginTop }}>
      <View style={{ flexDirection: "row", columnGap: px(15) }}>
        {/* flex: 1, not flexShrink: 1. With an auto basis react-pdf sizes the
            title from its one-line width and never re-wraps it, so a long
            title would run under the date. */}
        <View style={{ flex: 1 }}>{left}</View>
        {right ? (
          <Text
            style={{
              color: TERTIARY,
              flexShrink: 0,
              maxWidth: "45%",
              textAlign: "right",
            }}
          >
            {right}
          </Text>
        ) : null}
      </View>
      {sub ? <Text style={{ color: TERTIARY }}>{sub}</Text> : null}
    </View>
  )
}

function SummarySection({ data, theme }: { data: ResumeData; theme: Theme }) {
  const s = data.summary
  if (!s.style.is_visible) return null
  return (
    <Section
      title={s.title}
      theme={theme}
      entries={descriptionEntries(s.text, theme, "summary", 0)}
    />
  )
}

function keyValueEntries(
  rows: { name: string; level: string }[],
  theme: Theme,
  grid: boolean,
  bracketed: boolean
): ReactNode[] {
  if (!grid) {
    return rows.map((r, i) =>
      bracketed ? (
        <BulletRow key={i} theme={theme}>
          {r.name}
          {r.level ? (
            <Text style={{ color: TERTIARY }}> ({r.level})</Text>
          ) : null}
        </BulletRow>
      ) : (
        <View
          key={i}
          style={{ flexDirection: "row", columnGap: px(20) }}
          wrap={false}
        >
          <Text style={{ flex: 1 }}>{r.name}</Text>
          {r.level ? (
            <Text style={{ color: TERTIARY, textAlign: "right" }}>
              {r.level}
            </Text>
          ) : null}
        </View>
      )
    )
  }
  // Grid: two cells per line in a full-width column, one cell in a sidebar.
  const perRow = theme.inTwoColumns ? 1 : 2
  const lines: { name: string; level: string }[][] = []
  for (let i = 0; i < rows.length; i += perRow)
    lines.push(rows.slice(i, i + perRow))
  return lines.map((line, i) => (
    <View
      key={i}
      wrap={false}
      style={{ flexDirection: "row", marginTop: i === 0 ? 0 : px(10) }}
    >
      {line.map((r, j) => (
        <View
          key={j}
          style={{
            width: perRow === 1 ? "100%" : "50%",
            paddingRight: perRow === 1 ? 0 : px(20),
          }}
        >
          <View
            style={{
              flexDirection: "row",
              columnGap: px(20),
              maxWidth: px(250),
            }}
          >
            <Text style={{ flex: 1 }}>{r.name}</Text>
            {r.level ? (
              <Text style={{ color: TERTIARY, textAlign: "right" }}>
                {r.level}
              </Text>
            ) : null}
          </View>
        </View>
      ))}
    </View>
  ))
}

function SkillSection({ data, theme }: { data: ResumeData; theme: Theme }) {
  const s = data.skill
  if (!s.style.is_visible) return null
  const rows = s.skills
    .filter((x) => x.name.trim())
    .map((x) => ({ name: x.name, level: x.proficiency_level }))
  return (
    <Section
      title={s.title}
      theme={theme}
      entries={keyValueEntries(
        rows,
        theme,
        s.style.display_type === "grid",
        true
      )}
    />
  )
}

function LanguageSection({ data, theme }: { data: ResumeData; theme: Theme }) {
  const s = data.language
  if (!s.style.is_visible) return null
  const rows = s.languages
    .filter((x) => x.name.trim())
    .map((x) => ({ name: x.name, level: x.proficiency }))
  return (
    <Section
      title={s.title}
      theme={theme}
      entries={keyValueEntries(
        rows,
        theme,
        s.style.display_type === "grid",
        false
      )}
    />
  )
}

const ITEM_GAP = px(16)

function ExperienceSection({
  data,
  theme,
}: {
  data: ResumeData
  theme: Theme
}) {
  const s = data.experience
  if (!s.style.is_visible) return null
  const items = s.experiences.filter(
    (x) => x.position.trim() || x.company.trim() || x.description.trim()
  )
  const entries = items.flatMap((x, i) => [
    <ItemHead
      key={`h${i}`}
      marginTop={i === 0 ? 0 : ITEM_GAP}
      left={
        <Text style={{ fontWeight: 500, color: theme.title }}>
          {x.position}
        </Text>
      }
      right={formatDateRange(
        x.start_date,
        x.end_date,
        x.is_current,
        theme.labels.present
      )}
      sub={x.company}
    />,
    ...descriptionEntries(x.description, theme, `d${i}`),
  ])
  return <Section title={s.title} theme={theme} entries={entries} />
}

function EducationSection({ data, theme }: { data: ResumeData; theme: Theme }) {
  const s = data.education
  if (!s.style.is_visible) return null
  const items = s.educations.filter(
    (x) => x.institution.trim() || x.degree.trim() || x.field.trim()
  )
  const entries = items.flatMap((x, i) => {
    const program = [x.degree.trim(), x.field.trim()]
      .filter(Boolean)
      .join(theme.labels.degreeIn)
    const title = [x.institution.trim(), program].filter(Boolean).join(" - ")
    return [
      <ItemHead
        key={`h${i}`}
        marginTop={i === 0 ? 0 : ITEM_GAP}
        left={<Text style={{ color: TERTIARY }}>{title}</Text>}
        right={formatDateRange(
          x.start_date,
          x.end_date,
          x.is_current,
          theme.labels.present
        )}
      />,
      ...descriptionEntries(x.description, theme, `d${i}`),
    ]
  })
  return <Section title={s.title} theme={theme} entries={entries} />
}

function CertificateSection({
  data,
  theme,
}: {
  data: ResumeData
  theme: Theme
}) {
  const s = data.certificate
  if (!s.style.is_visible) return null
  const items = s.certificates.filter((x) => x.name.trim())
  const entries = items.flatMap((x, i) => {
    const href = normalizeUrl(x.url)
    const name = href ? (
      // The icon sits on the name's last line, so it stays next to the
      // text when a long name wraps.
      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-end",
          columnGap: px(4),
        }}
      >
        <Link
          src={href}
          style={{
            color: theme.title,
            fontWeight: 500,
            textDecoration: "none",
          }}
        >
          {x.name}
        </Link>
        <View style={{ marginBottom: (BASE_SIZE * LINE_HEIGHT - px(12)) / 2 }}>
          <PdfIcon name="arrow-up-right" size={px(12)} color={TERTIARY} />
        </View>
      </View>
    ) : (
      <Text style={{ color: theme.title, fontWeight: 500 }}>{x.name}</Text>
    )
    return [
      <ItemHead
        key={`h${i}`}
        marginTop={i === 0 ? 0 : ITEM_GAP}
        left={name}
        right={formatDateRange(
          x.start_date,
          x.end_date,
          x.no_expire,
          theme.labels.present
        )}
        sub={x.issuer}
      />,
      ...descriptionEntries(x.description, theme, `d${i}`),
    ]
  })
  return <Section title={s.title} theme={theme} entries={entries} />
}

/* -------------------------------- Watermark -------------------------------- */

function Watermark({
  color,
  side,
  bottom,
}: {
  color: string
  side: number
  bottom: number
}) {
  return (
    <View
      fixed
      style={{
        position: "absolute",
        left: side,
        right: side,
        bottom,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        opacity: 0.6,
        fontFamily: PDF_FONT_FAMILY.Roboto,
      }}
    >
      <Link
        src="https://febrianamir.com"
        style={{ color, textDecoration: "none", fontSize: px(14) }}
      >
        febrianamir.com
      </Link>
      <View
        style={{ flexDirection: "row", alignItems: "center", columnGap: px(4) }}
      >
        <Text style={{ fontSize: px(14), fontWeight: 700 }}>
          Bikinin <Text style={{ color: "#ff7f2a" }}>CV</Text>
        </Text>
      </View>
    </View>
  )
}
