import { LAYOUT_PRESETS, type LayoutPresetId } from "./templates"
import type { LayoutConfig, ResumeData, TemplateStyles } from "./types"

/**
 * Applies a template's styles to a resume while keeping its content.
 * Ported from mergeTemplateStyles in the original Go backend. Unlike the
 * original, the user's per-section visibility, watermark and content language
 * choices are preserved, because they are content decisions, not looks.
 */
export function applyTemplateStyles(
  data: ResumeData,
  styles: TemplateStyles
): ResumeData {
  const s = structuredClone(styles)
  return {
    ...data,
    header: { ...data.header, header_style: s.header.header_style },
    summary: {
      ...data.summary,
      style: { ...s.summary.style, is_visible: data.summary.style.is_visible },
    },
    skill: {
      ...data.skill,
      style: { ...s.skill.style, is_visible: data.skill.style.is_visible },
    },
    experience: {
      ...data.experience,
      style: {
        ...s.experience.style,
        is_visible: data.experience.style.is_visible,
      },
    },
    education: {
      ...data.education,
      style: {
        ...s.education.style,
        is_visible: data.education.style.is_visible,
      },
    },
    language: {
      ...data.language,
      style: {
        ...s.language.style,
        is_visible: data.language.style.is_visible,
      },
    },
    certificate: {
      ...data.certificate,
      style: {
        ...s.certificate.style,
        is_visible: data.certificate.style.is_visible,
      },
    },
    resume_style: {
      ...s.resume_style,
      with_watermark: data.resume_style.with_watermark,
      content_language: data.resume_style.content_language,
    },
  }
}

function styleFingerprint(s: TemplateStyles | ResumeData): string {
  const rs = s.resume_style
  return JSON.stringify([
    s.header.header_style.layout_mode,
    s.header.header_style.profile_image_corners,
    s.skill.style.display_type,
    s.language.style.display_type,
    rs.font_family,
    rs.heading_underline_type,
    rs.with_contact_icons,
    rs.background_color.toLowerCase(),
    rs.title_color.toLowerCase(),
    rs.section_spacing_percentage,
    rs.page_margin_percentage,
    rs.layout_config.column_widths,
    rs.layout_config.columns.map((c) => c.items.map((i) => i.id)),
  ])
}

/**
 * True when the resume's styles no longer match its template, so the UI can
 * label it "Custom template". Visibility, watermark and content language are
 * ignored, as in the original checkCustomTemplate.
 */
export function isCustomized(
  data: ResumeData,
  styles: TemplateStyles
): boolean {
  return styleFingerprint(data) !== styleFingerprint(styles)
}

export function detectLayoutPreset(
  layout: LayoutConfig
): LayoutPresetId | null {
  if (layout.columns.length === 1) return "oneColumn"
  if (layout.columns.length === 2) {
    const first = layout.column_widths[0]
    if (first === LAYOUT_PRESETS.twoColumnLeftSmall.column_widths[0])
      return "twoColumnLeftSmall"
    if (first === LAYOUT_PRESETS.twoColumnRightSmall.column_widths[0])
      return "twoColumnRightSmall"
  }
  return null
}

/**
 * Switches the column structure to a preset.
 *
 * Between the two sidebar layouts, the columns trade places, so the user's
 * sidebar sections stay in the narrow column as it moves to the other side.
 * Changing the number of columns starts from the preset's own arrangement.
 *
 * `current` may be an immer draft, which `structuredClone` can't copy, so the
 * columns are copied by hand.
 */
export function applyLayoutPreset(
  current: LayoutConfig,
  preset: LayoutPresetId
): LayoutConfig {
  const target = LAYOUT_PRESETS[preset]
  const from = detectLayoutPreset(current)
  if (
    from !== null &&
    from !== preset &&
    from !== "oneColumn" &&
    preset !== "oneColumn"
  ) {
    return {
      columns: [...current.columns].reverse().map((column, i) => ({
        id: i + 1,
        items: column.items.map((item) => ({ ...item })),
      })),
      column_widths: [...target.column_widths],
    }
  }
  return structuredClone(target)
}

export type DescriptionBlock =
  { type: "p"; text: string } | { type: "ul"; items: string[] }

const BULLET_RE = /^\s*(?:[-•*·–])\s+/

/**
 * Splits free text into paragraphs and bullet points. Lines starting with
 * "- ", "• " or "* " become bullets; other non-empty lines are paragraphs.
 * Returns blocks in reading order so paragraphs and lists can interleave.
 */
export function parseDescription(text: string): DescriptionBlock[] {
  const blocks: DescriptionBlock[] = []
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) continue
    if (BULLET_RE.test(line)) {
      const itemText = line.replace(BULLET_RE, "").trim()
      if (!itemText) continue
      const last = blocks[blocks.length - 1]
      if (last && last.type === "ul") last.items.push(itemText)
      else blocks.push({ type: "ul", items: [itemText] })
    } else {
      const last = blocks[blocks.length - 1]
      if (last && last.type === "p") last.text += " " + line
      else blocks.push({ type: "p", text: line })
    }
  }
  return blocks
}

export const DARK_TEXT = "#1a1a1a"
export const LIGHT_TEXT = "#f5f5f5"

export function hexToRgb(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return null
  let h = m[1]
  if (h.length === 3)
    h = h
      .split("")
      .map((c) => c + c)
      .join("")
  const n = parseInt(h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** Text color that reads on the given background (ported getContrastColor). */
export function contrastText(background: string): string {
  const rgb = hexToRgb(background)
  if (!rgb) return DARK_TEXT
  const [r, g, b] = rgb
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.5 ? DARK_TEXT : LIGHT_TEXT
}

export function isDarkBackground(background: string): boolean {
  return contrastText(background) === LIGHT_TEXT
}

/** Adds a scheme to bare URLs so links in the PDF are clickable. */
export function normalizeUrl(href: string): string {
  const v = href.trim()
  if (!v) return ""
  if (/^(https?:|mailto:|tel:)/i.test(v)) return v
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return `mailto:${v}`
  return `https://${v}`
}

export function formatDateRange(
  start: string,
  end: string,
  ongoing: boolean,
  presentLabel: string
): string {
  const s = start.trim()
  const e = ongoing ? presentLabel : end.trim()
  if (s && e) return `${s} - ${e}`
  return s || e
}

export function safeFileName(name: string): string {
  const cleaned = name
    .replace(/[\\/:*?"<>|]+/g, "")
    .replace(/\s+/g, " ")
    .trim()
  return cleaned || "CV"
}
