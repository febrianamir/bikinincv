import type {
  ColumnItem,
  LayoutConfig,
  ResumeTemplate,
  SectionId,
  TemplateStyles,
} from "./types"

// Section display names used in the layout board. The visible section titles
// in the PDF come from each section's own editable `title` field.
export const SECTION_NAMES: Record<SectionId, string> = {
  summary: "Summary",
  skills: "Skills",
  experience: "Experience",
  education: "Education",
  language: "Language",
  certificate: "Certificate",
}

const item = (id: SectionId): ColumnItem => ({ id, name: SECTION_NAMES[id] })

export type LayoutPresetId =
  "oneColumn" | "twoColumnLeftSmall" | "twoColumnRightSmall"

export const LAYOUT_PRESETS: Record<LayoutPresetId, LayoutConfig> = {
  oneColumn: {
    columns: [
      {
        id: 1,
        items: [
          item("summary"),
          item("experience"),
          item("education"),
          item("skills"),
          item("language"),
          item("certificate"),
        ],
      },
    ],
    column_widths: ["100%"],
  },
  twoColumnLeftSmall: {
    columns: [
      { id: 1, items: [item("summary"), item("skills"), item("language")] },
      {
        id: 2,
        items: [item("experience"), item("education"), item("certificate")],
      },
    ],
    column_widths: ["35%", "58%"],
  },
  twoColumnRightSmall: {
    columns: [
      {
        id: 1,
        items: [item("experience"), item("education"), item("certificate")],
      },
      { id: 2, items: [item("summary"), item("skills"), item("language")] },
    ],
    column_widths: ["58%", "35%"],
  },
}

function styles(
  overrides: Pick<
    TemplateStyles["resume_style"],
    | "font_family"
    | "heading_underline_type"
    | "background_color"
    | "title_color"
  > & {
    layout: LayoutPresetId
    header_layout: TemplateStyles["header"]["header_style"]["layout_mode"]
  }
): TemplateStyles {
  return {
    header: {
      header_style: {
        profile_image_corners: 50,
        layout_mode: overrides.header_layout,
      },
    },
    summary: { style: { is_visible: true } },
    skill: { style: { display_type: "grid", is_visible: true } },
    experience: { style: { is_visible: true } },
    education: { style: { is_visible: true } },
    language: { style: { display_type: "grid", is_visible: true } },
    certificate: { style: { is_visible: true } },
    resume_style: {
      font_family: overrides.font_family,
      heading_underline_type: overrides.heading_underline_type,
      // The original free tier forced a watermark; here it is opt-in.
      with_watermark: false,
      with_contact_icons: true,
      background_color: overrides.background_color,
      title_color: overrides.title_color,
      section_spacing_percentage: 100,
      page_margin_percentage: 100,
      layout_config: structuredClone(LAYOUT_PRESETS[overrides.layout]),
    },
  }
}

// The five templates from the original app (bikinincv/cmd/seeder/templates.go),
// with rgba colors converted to hex.
export const TEMPLATES: ResumeTemplate[] = [
  {
    id: 1,
    thumbnail: "templates/001.webp",
    styles: styles({
      font_family: "Roboto",
      heading_underline_type: "solid",
      background_color: "#ffffff",
      title_color: "#2596be",
      layout: "twoColumnLeftSmall",
      header_layout: "2column-left",
    }),
  },
  {
    id: 2,
    thumbnail: "templates/002.webp",
    styles: styles({
      font_family: "Arial",
      heading_underline_type: "dashed",
      background_color: "#ffffff",
      title_color: "#e28743",
      layout: "oneColumn",
      header_layout: "2column-left",
    }),
  },
  {
    id: 3,
    thumbnail: "templates/003.webp",
    styles: styles({
      font_family: "Roboto",
      heading_underline_type: "dotted",
      background_color: "#ffffff",
      title_color: "#063970",
      layout: "twoColumnRightSmall",
      header_layout: "2column-left",
    }),
  },
  {
    id: 4,
    thumbnail: "templates/004.webp",
    styles: styles({
      font_family: "Arial",
      heading_underline_type: "solid",
      background_color: "#f7feff",
      title_color: "#297280",
      layout: "oneColumn",
      header_layout: "2column-left",
    }),
  },
  {
    id: 5,
    thumbnail: "templates/005.webp",
    styles: styles({
      font_family: "Times New Roman",
      heading_underline_type: "dashed",
      background_color: "#ffffff",
      title_color: "#176a52",
      layout: "oneColumn",
      header_layout: "1column",
    }),
  },
]

export function getTemplate(id: number): ResumeTemplate {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0]
}

export function templateThumbnailUrl(template: ResumeTemplate): string {
  return `${import.meta.env.BASE_URL}${template.thumbnail}`
}
