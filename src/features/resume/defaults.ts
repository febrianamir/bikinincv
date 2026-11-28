import { getTemplate } from "./templates"
import type {
  CertificateItem,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  Locale,
  PersonalLink,
  ResumeData,
  SkillItem,
  TemplateStyles,
} from "./types"

export const SECTION_TITLES: Record<
  Locale,
  Record<
    | "summary"
    | "skill"
    | "experience"
    | "education"
    | "language"
    | "certificate",
    string
  >
> = {
  en: {
    summary: "Summary",
    skill: "Skills",
    experience: "Experience",
    education: "Education",
    language: "Languages",
    certificate: "Certificates",
  },
  id: {
    summary: "Ringkasan",
    skill: "Keahlian",
    experience: "Pengalaman",
    education: "Pendidikan",
    language: "Bahasa",
    certificate: "Sertifikat",
  },
}

/** Builds an empty resume, styled by the given template. */
export function createEmptyResumeData(
  styles: TemplateStyles,
  locale: Locale
): ResumeData {
  const s = structuredClone(styles)
  const titles = SECTION_TITLES[locale]
  return {
    header: {
      name: "",
      title: "",
      phone_number: "",
      email: "",
      gender: "",
      birth_date: "",
      religion: "",
      links: [],
      location: "",
      header_style: s.header.header_style,
    },
    summary: { title: titles.summary, text: "", style: s.summary.style },
    skill: { title: titles.skill, skills: [], style: s.skill.style },
    experience: {
      title: titles.experience,
      experiences: [],
      style: s.experience.style,
    },
    education: {
      title: titles.education,
      educations: [],
      style: s.education.style,
    },
    language: {
      title: titles.language,
      languages: [],
      style: s.language.style,
    },
    certificate: {
      title: titles.certificate,
      certificates: [],
      style: s.certificate.style,
    },
    resume_style: { ...s.resume_style, content_language: locale },
  }
}

export function createDefaultResumeData(locale: Locale): ResumeData {
  return createEmptyResumeData(getTemplate(1).styles, locale)
}

export const emptyLink = (): PersonalLink => ({ href: "", display: "" })
export const emptySkill = (): SkillItem => ({ name: "", proficiency_level: "" })
export const emptyLanguage = (): LanguageItem => ({ name: "", proficiency: "" })
export const emptyExperience = (): ExperienceItem => ({
  company: "",
  position: "",
  start_date: "",
  end_date: "",
  is_current: false,
  description: "",
})
export const emptyEducation = (): EducationItem => ({
  institution: "",
  degree: "",
  field: "",
  start_date: "",
  end_date: "",
  is_current: false,
  description: "",
})
export const emptyCertificate = (): CertificateItem => ({
  name: "",
  issuer: "",
  start_date: "",
  end_date: "",
  no_expire: false,
  url: "",
  description: "",
})
