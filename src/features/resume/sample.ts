import type { Locale, ResumeData } from "./types"

type SampleContent = Omit<ResumeData, "resume_style" | "header"> & {
  header: Omit<ResumeData["header"], "header_style">
}

// Example content (a fictional person) shown when the user asks to fill a CV
// with an example. Mirrors the sample used in the original template previews.
const SAMPLES: Record<Locale, SampleContent> = {
  id: {
    header: {
      name: "Andi Pratama",
      title: "Koordinator Operasional & Administrasi",
      phone_number: "+6281234567890",
      email: "andi.pratama@maildummy.com",
      gender: "",
      birth_date: "",
      religion: "",
      links: [
        {
          href: "https://andipratama-profile.com",
          display: "andipratama-profile.com",
        },
      ],
      location: "Makassar, Indonesia",
    },
    summary: {
      title: "RINGKASAN",
      text: "Koordinator Operasional dan Administrasi dengan pengalaman lebih dari 4 tahun dalam mengelola proses bisnis harian, administrasi perusahaan, serta koordinasi lintas divisi. Terbiasa menangani dokumentasi, pengolahan data operasional, pelaporan manajemen, serta memastikan kepatuhan terhadap prosedur internal perusahaan.",
      style: { is_visible: true },
    },
    skill: {
      title: "KEAHLIAN",
      skills: [
        { name: "Koordinasi Operasional", proficiency_level: "Advanced" },
        { name: "Penyusunan SOP", proficiency_level: "Intermediate" },
        { name: "Administrasi & Dokumentasi", proficiency_level: "Advanced" },
        {
          name: "Analisis Data Operasional",
          proficiency_level: "Intermediate",
        },
        { name: "Pelaporan Manajemen", proficiency_level: "Advanced" },
        { name: "Microsoft Excel", proficiency_level: "Intermediate" },
      ],
      style: { is_visible: true, display_type: "grid" },
    },
    experience: {
      title: "PENGALAMAN KERJA",
      experiences: [
        {
          company: "PT Nusantara Solusi Mandiri",
          position: "Koordinator Operasional",
          start_date: "09/2022",
          end_date: "",
          is_current: true,
          description:
            "- Mengelola dan mengoordinasikan operasional harian perusahaan yang mencakup beberapa unit bisnis.\n- Menyusun, menerapkan, dan memperbarui Standar Operasional Prosedur (SOP).\n- Mengawasi proses administrasi, pencatatan data, dan alur kerja operasional.\n- Menyusun laporan operasional dan analisis data untuk kebutuhan manajemen.",
        },
        {
          company: "PT Cakrawala Prima Teknologi",
          position: "Staf Administrasi & Operasional",
          start_date: "09/2021",
          end_date: "08/2022",
          is_current: false,
          description:
            "- Menangani administrasi harian perusahaan termasuk pengelolaan data dan arsip.\n- Mendukung kegiatan operasional dengan memastikan kelengkapan dan keakuratan data.\n- Berkoordinasi dengan berbagai divisi untuk kebutuhan administrasi dan pelaporan.",
        },
      ],
      style: { is_visible: true },
    },
    education: {
      title: "PENDIDIKAN",
      educations: [
        {
          institution: "Universitas Hasanuddin",
          degree: "S1",
          field: "Manajemen",
          start_date: "2017",
          end_date: "2021",
          is_current: false,
          description:
            "Fokus pada manajemen operasional dan sistem informasi manajemen.",
        },
      ],
      style: { is_visible: true },
    },
    language: {
      title: "BAHASA",
      languages: [
        { name: "Indonesia", proficiency: "Native" },
        { name: "Inggris", proficiency: "Intermediate" },
      ],
      style: { is_visible: true, display_type: "grid" },
    },
    certificate: {
      title: "SERTIFIKAT",
      certificates: [
        {
          name: "Pelatihan Administrasi Perkantoran",
          issuer: "Lembaga Pelatihan Nasional Mandiri",
          start_date: "06/2021",
          end_date: "",
          no_expire: true,
          url: "",
          description: "",
        },
      ],
      style: { is_visible: true },
    },
  },
  en: {
    header: {
      name: "Andi Pratama",
      title: "Operations & Administration Coordinator",
      phone_number: "+6281234567890",
      email: "andi.pratama@maildummy.com",
      gender: "",
      birth_date: "",
      religion: "",
      links: [
        {
          href: "https://andipratama-profile.com",
          display: "andipratama-profile.com",
        },
      ],
      location: "Makassar, Indonesia",
    },
    summary: {
      title: "SUMMARY",
      text: "Operations and Administration Coordinator with 4+ years of experience running day-to-day business processes, company administration and cross-team coordination. Comfortable with documentation, operational data, management reporting and keeping internal procedures compliant.",
      style: { is_visible: true },
    },
    skill: {
      title: "SKILLS",
      skills: [
        { name: "Operations Coordination", proficiency_level: "Advanced" },
        { name: "SOP Writing", proficiency_level: "Intermediate" },
        {
          name: "Administration & Documentation",
          proficiency_level: "Advanced",
        },
        {
          name: "Operational Data Analysis",
          proficiency_level: "Intermediate",
        },
        { name: "Management Reporting", proficiency_level: "Advanced" },
        { name: "Microsoft Excel", proficiency_level: "Intermediate" },
      ],
      style: { is_visible: true, display_type: "grid" },
    },
    experience: {
      title: "EXPERIENCE",
      experiences: [
        {
          company: "PT Nusantara Solusi Mandiri",
          position: "Operations Coordinator",
          start_date: "09/2022",
          end_date: "",
          is_current: true,
          description:
            "- Coordinated daily operations across several business units.\n- Wrote, rolled out and maintained standard operating procedures (SOPs).\n- Oversaw administration, record keeping and operational workflows.\n- Prepared operational reports and data analysis for management.",
        },
        {
          company: "PT Cakrawala Prima Teknologi",
          position: "Administration & Operations Staff",
          start_date: "09/2021",
          end_date: "08/2022",
          is_current: false,
          description:
            "- Handled daily company administration, including data and archive management.\n- Supported operations by keeping data complete and accurate.\n- Worked with other teams on administration and reporting needs.",
        },
      ],
      style: { is_visible: true },
    },
    education: {
      title: "EDUCATION",
      educations: [
        {
          institution: "Hasanuddin University",
          degree: "Bachelor",
          field: "Management",
          start_date: "2017",
          end_date: "2021",
          is_current: false,
          description:
            "Focused on operations management and management information systems.",
        },
      ],
      style: { is_visible: true },
    },
    language: {
      title: "LANGUAGES",
      languages: [
        { name: "Indonesian", proficiency: "Native" },
        { name: "English", proficiency: "Intermediate" },
      ],
      style: { is_visible: true, display_type: "grid" },
    },
    certificate: {
      title: "CERTIFICATES",
      certificates: [
        {
          name: "Office Administration Training",
          issuer: "Lembaga Pelatihan Nasional Mandiri",
          start_date: "06/2021",
          end_date: "",
          no_expire: true,
          url: "",
          description: "",
        },
      ],
      style: { is_visible: true },
    },
  },
}

/** Returns the resume with its content replaced by example content; styles are kept. */
export function withSampleContent(
  data: ResumeData,
  locale: Locale
): ResumeData {
  const sample = structuredClone(SAMPLES[locale])
  return {
    header: { ...sample.header, header_style: data.header.header_style },
    summary: { ...sample.summary, style: data.summary.style },
    skill: { ...sample.skill, style: data.skill.style },
    experience: { ...sample.experience, style: data.experience.style },
    education: { ...sample.education, style: data.education.style },
    language: { ...sample.language, style: data.language.style },
    certificate: { ...sample.certificate, style: data.certificate.style },
    resume_style: { ...data.resume_style, content_language: locale },
  }
}
