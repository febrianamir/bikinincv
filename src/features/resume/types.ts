// Resume data model. Field names keep the snake_case shape of the original
// BikininCV data so the seed templates port over verbatim.

export type Locale = "id" | "en"

export type HeaderLayoutMode = "2column-left" | "1column"
export type DisplayType = "list" | "grid"
export type UnderlineType = "solid" | "dashed" | "dotted"
export type FontFamily = "Roboto" | "Inter" | "Arial" | "Times New Roman"

export type SectionId =
  "summary" | "skills" | "experience" | "education" | "language" | "certificate"

export interface PersonalLink {
  href: string
  display: string
}

export interface HeaderStyle {
  /** 0–100, mapped to 0–50% border radius on the photo. */
  profile_image_corners: number
  layout_mode: HeaderLayoutMode
}

export interface Header {
  name: string
  title: string
  phone_number: string
  email: string
  gender: string
  birth_date: string
  religion: string
  links: PersonalLink[]
  location: string
  header_style: HeaderStyle
}

export interface VisibilityStyle {
  is_visible: boolean
}

export interface ListStyle extends VisibilityStyle {
  display_type: DisplayType
}

export interface Summary {
  title: string
  text: string
  style: VisibilityStyle
}

export interface SkillItem {
  name: string
  proficiency_level: string
}

export interface Skill {
  title: string
  skills: SkillItem[]
  style: ListStyle
}

export interface ExperienceItem {
  company: string
  position: string
  start_date: string
  end_date: string
  is_current: boolean
  description: string
}

export interface Experience {
  title: string
  experiences: ExperienceItem[]
  style: VisibilityStyle
}

export interface EducationItem {
  institution: string
  degree: string
  field: string
  start_date: string
  end_date: string
  is_current: boolean
  description: string
}

export interface Education {
  title: string
  educations: EducationItem[]
  style: VisibilityStyle
}

export interface LanguageItem {
  name: string
  proficiency: string
}

export interface Language {
  title: string
  languages: LanguageItem[]
  style: ListStyle
}

export interface CertificateItem {
  name: string
  issuer: string
  start_date: string
  end_date: string
  no_expire: boolean
  url: string
  description: string
}

export interface Certificate {
  title: string
  certificates: CertificateItem[]
  style: VisibilityStyle
}

export interface ColumnItem {
  id: SectionId
  name: string
}

export interface Column {
  id: number
  items: ColumnItem[]
}

export interface LayoutConfig {
  columns: Column[]
  /** CSS-like percentages, e.g. ["35%", "58%"]. */
  column_widths: string[]
}

export interface ResumeStyle {
  font_family: FontFamily
  heading_underline_type: UnderlineType
  with_watermark: boolean
  with_contact_icons: boolean
  /** Hex color, e.g. "#ffffff". */
  background_color: string
  /** Hex color used for job title, positions and certificate links. */
  title_color: string
  section_spacing_percentage: number
  page_margin_percentage: number
  layout_config: LayoutConfig
  /** Language for fixed words printed in the PDF ("Present" / "Sekarang"). */
  content_language: Locale
}

export interface ResumeData {
  header: Header
  summary: Summary
  skill: Skill
  experience: Experience
  education: Education
  language: Language
  certificate: Certificate
  resume_style: ResumeStyle
}

/** Style-only subset of ResumeData that a template defines. */
export interface TemplateStyles {
  header: { header_style: HeaderStyle }
  summary: { style: VisibilityStyle }
  skill: { style: ListStyle }
  experience: { style: VisibilityStyle }
  education: { style: VisibilityStyle }
  language: { style: ListStyle }
  certificate: { style: VisibilityStyle }
  resume_style: Omit<ResumeStyle, "content_language">
}

export interface ResumeTemplate {
  id: number
  thumbnail: string
  styles: TemplateStyles
}

export interface Resume {
  id: string
  name: string
  templateId: number
  data: ResumeData
  /** JPEG data URL, or "" when there is no photo. */
  photo: string
  createdAt: string
  updatedAt: string
}
