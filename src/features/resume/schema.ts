import { z } from "zod"

// Validation for anything that comes from outside the running app: localStorage
// on startup and imported backup files. Missing optional fields get defaults so
// slightly older or hand-edited data still loads.

const str = z.string().catch("")
const bool = (d: boolean) => z.boolean().catch(d)
const pct = (d: number) => z.number().min(0).max(300).catch(d)
const hex = (d: string) =>
  z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .catch(d)

const visibility = z
  .object({ is_visible: bool(true) })
  .catch({ is_visible: true })
const listStyle = z
  .object({
    is_visible: bool(true),
    display_type: z.enum(["list", "grid"]).catch("list"),
  })
  .catch({ is_visible: true, display_type: "list" })

const sectionId = z.enum([
  "summary",
  "skills",
  "experience",
  "education",
  "language",
  "certificate",
])

export const resumeDataSchema = z.object({
  header: z.object({
    name: str,
    title: str,
    phone_number: str,
    email: str,
    gender: str,
    birth_date: str,
    religion: str,
    links: z.array(z.object({ href: str, display: str })).catch([]),
    location: str,
    header_style: z
      .object({
        profile_image_corners: z.number().min(0).max(100).catch(50),
        layout_mode: z.enum(["2column-left", "1column"]).catch("2column-left"),
      })
      .catch({ profile_image_corners: 50, layout_mode: "2column-left" }),
  }),
  summary: z.object({ title: str, text: str, style: visibility }),
  skill: z.object({
    title: str,
    skills: z.array(z.object({ name: str, proficiency_level: str })).catch([]),
    style: listStyle,
  }),
  experience: z.object({
    title: str,
    experiences: z
      .array(
        z.object({
          company: str,
          position: str,
          start_date: str,
          end_date: str,
          is_current: bool(false),
          description: str,
        })
      )
      .catch([]),
    style: visibility,
  }),
  education: z.object({
    title: str,
    educations: z
      .array(
        z.object({
          institution: str,
          degree: str,
          field: str,
          start_date: str,
          end_date: str,
          is_current: bool(false),
          description: str,
        })
      )
      .catch([]),
    style: visibility,
  }),
  language: z.object({
    title: str,
    languages: z.array(z.object({ name: str, proficiency: str })).catch([]),
    style: listStyle,
  }),
  certificate: z.object({
    title: str,
    certificates: z
      .array(
        z.object({
          name: str,
          issuer: str,
          start_date: str,
          end_date: str,
          no_expire: bool(false),
          url: str,
          description: str,
        })
      )
      .catch([]),
    style: visibility,
  }),
  resume_style: z.object({
    font_family: z
      .enum(["Roboto", "Inter", "Arial", "Times New Roman"])
      .catch("Roboto"),
    heading_underline_type: z
      .enum(["solid", "dashed", "dotted"])
      .catch("solid"),
    with_watermark: bool(false),
    with_contact_icons: bool(true),
    background_color: hex("#ffffff"),
    title_color: hex("#2596be"),
    section_spacing_percentage: pct(100),
    page_margin_percentage: pct(100),
    layout_config: z.object({
      columns: z
        .array(
          z.object({
            id: z.number(),
            items: z.array(z.object({ id: sectionId, name: str })),
          })
        )
        .min(1)
        .max(2),
      column_widths: z
        .array(z.string().regex(/^\d+(\.\d+)?%$/))
        .min(1)
        .max(2),
    }),
    content_language: z.enum(["id", "en"]).catch("id"),
  }),
})

export const resumeSchema = z.object({
  id: z.string().min(1),
  name: z.string().catch("CV"),
  templateId: z.number().int().catch(1),
  data: resumeDataSchema,
  photo: z
    .string()
    .refine((v) => v === "" || v.startsWith("data:image/"))
    .catch(""),
  createdAt: z.string().catch(() => new Date().toISOString()),
  updatedAt: z.string().catch(() => new Date().toISOString()),
})

export const BACKUP_FORMAT = "bikinincv-backup"

export const backupSchema = z.object({
  format: z.literal(BACKUP_FORMAT),
  version: z.literal(1),
  exportedAt: z.string(),
  resumes: z.array(z.unknown()),
})
