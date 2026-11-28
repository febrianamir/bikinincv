import type { Locale } from "@/features/resume/types"
import { useI18n } from "@/i18n"

interface LegalDoc {
  title: string
  updated: string
  intro: string
  sections: { heading: string; paragraphs?: string[]; items?: string[] }[]
}

const CONTACT = "bikinincv.project@gmail.com"

const PRIVACY: Record<Locale, LegalDoc> = {
  en: {
    title: "Privacy policy",
    updated: "Last updated: 28 November 2026",
    intro:
      "BikininCV runs entirely in your web browser. There are no accounts and no BikininCV server that receives your CVs. This page explains what that means for your data.",
    sections: [
      {
        heading: "What is stored, and where",
        paragraphs: [
          "Your CVs, including any profile photo, and your language preference are saved in your browser's local storage on your device. They are never uploaded to BikininCV.",
          "PDF files are generated on your device. Downloading a PDF or a backup file saves it wherever your browser saves downloads.",
        ],
      },
      {
        heading: "What we don't do",
        items: [
          "We don't ask for your name, email or any account details.",
          "We don't use analytics, advertising or tracking cookies.",
          "We don't load fonts or scripts from third-party services; everything the app needs is served with it.",
        ],
      },
      {
        heading: "The website host",
        paragraphs: [
          "Like any website, the server that delivers BikininCV's files may keep standard technical logs, such as your IP address and the time of the request. These logs don't contain the content of your CVs.",
        ],
      },
      {
        heading: "Your control",
        items: [
          "Delete a CV from “My CVs” at any time.",
          "Clearing this site's data in your browser removes all of your CVs.",
          "Export a backup file to keep a copy or move your CVs to another device.",
          "Anyone with access to this browser profile can open your CVs. Use a private device or profile for sensitive information.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: [`Questions about this policy can be sent to ${CONTACT}.`],
      },
    ],
  },
  id: {
    title: "Kebijakan privasi",
    updated: "Terakhir diperbarui: 28 November 2026",
    intro:
      "BikininCV berjalan sepenuhnya di browser kamu. Tidak ada akun dan tidak ada server BikininCV yang menerima CV kamu. Halaman ini menjelaskan apa artinya bagi datamu.",
    sections: [
      {
        heading: "Apa yang disimpan, dan di mana",
        paragraphs: [
          "CV kamu, termasuk foto profil, serta pilihan bahasa disimpan di penyimpanan lokal browser di perangkatmu. Data tersebut tidak pernah diunggah ke BikininCV.",
          "File PDF dibuat di perangkatmu. Mengunduh PDF atau file cadangan akan menyimpannya di lokasi unduhan browser kamu.",
        ],
      },
      {
        heading: "Yang tidak kami lakukan",
        items: [
          "Kami tidak meminta nama, email, atau data akun apa pun.",
          "Kami tidak memakai analitik, iklan, atau cookie pelacak.",
          "Kami tidak memuat font atau skrip dari layanan pihak ketiga; semua yang dibutuhkan aplikasi disajikan bersamanya.",
        ],
      },
      {
        heading: "Penyedia hosting",
        paragraphs: [
          "Seperti situs web lainnya, server yang mengirimkan file BikininCV dapat menyimpan log teknis standar, seperti alamat IP dan waktu permintaan. Log tersebut tidak berisi isi CV kamu.",
        ],
      },
      {
        heading: "Kendali di tanganmu",
        items: [
          "Hapus CV dari “CV Saya” kapan saja.",
          "Menghapus data situs ini di browser akan menghapus semua CV kamu.",
          "Ekspor file cadangan untuk menyimpan salinan atau memindahkan CV ke perangkat lain.",
          "Siapa pun yang bisa mengakses profil browser ini dapat membuka CV kamu. Gunakan perangkat atau profil pribadi untuk informasi sensitif.",
        ],
      },
      {
        heading: "Kontak",
        paragraphs: [
          `Pertanyaan tentang kebijakan ini dapat dikirim ke ${CONTACT}.`,
        ],
      },
    ],
  },
}

const TERMS: Record<Locale, LegalDoc> = {
  en: {
    title: "Terms of use",
    updated: "Last updated: 28 November 2026",
    intro:
      "By using BikininCV you agree to these terms. They're short because the service is simple.",
    sections: [
      {
        heading: "The service",
        paragraphs: [
          "BikininCV is a free tool for writing CVs and exporting them as PDF files. All features are available to everyone at no cost. It runs in your browser and does not require an account.",
        ],
      },
      {
        heading: "Your content",
        paragraphs: [
          "You own everything you write in BikininCV. You're responsible for making sure your CV is accurate and that you have the right to use any photo or text you add.",
        ],
      },
      {
        heading: "Keeping your data safe",
        paragraphs: [
          "Your CVs exist only in your browser's storage. BikininCV can't recover them if they're deleted, if browser data is cleared, or if the device is lost. Export backups regularly.",
        ],
      },
      {
        heading: "No warranty",
        paragraphs: [
          "BikininCV is provided “as is”, without warranties of any kind. We don't guarantee that a CV made with it will lead to a job or interview, or that the service will always be available or error-free.",
        ],
      },
      {
        heading: "Limitation of liability",
        paragraphs: [
          "To the extent permitted by law, BikininCV is not liable for any loss of data, opportunities or other damages arising from use of the service.",
        ],
      },
      {
        heading: "Changes",
        paragraphs: [
          `These terms may be updated. The date at the top shows when they last changed. Questions can be sent to ${CONTACT}.`,
        ],
      },
    ],
  },
  id: {
    title: "Ketentuan penggunaan",
    updated: "Terakhir diperbarui: 28 November 2026",
    intro:
      "Dengan memakai BikininCV, kamu menyetujui ketentuan ini. Ketentuannya singkat karena layanannya sederhana.",
    sections: [
      {
        heading: "Layanan",
        paragraphs: [
          "BikininCV adalah alat gratis untuk menulis CV dan mengekspornya sebagai file PDF. Semua fitur tersedia untuk semua orang tanpa biaya. Layanan berjalan di browser dan tidak membutuhkan akun.",
        ],
      },
      {
        heading: "Konten milikmu",
        paragraphs: [
          "Semua yang kamu tulis di BikininCV adalah milikmu. Kamu bertanggung jawab memastikan CV kamu akurat dan bahwa kamu berhak memakai foto atau teks yang kamu tambahkan.",
        ],
      },
      {
        heading: "Menjaga datamu",
        paragraphs: [
          "CV kamu hanya ada di penyimpanan browser. BikininCV tidak bisa memulihkannya jika terhapus, jika data browser dibersihkan, atau jika perangkat hilang. Ekspor cadangan secara berkala.",
        ],
      },
      {
        heading: "Tanpa jaminan",
        paragraphs: [
          "BikininCV disediakan “sebagaimana adanya”, tanpa jaminan apa pun. Kami tidak menjamin CV yang dibuat akan menghasilkan pekerjaan atau wawancara, atau bahwa layanan selalu tersedia dan bebas galat.",
        ],
      },
      {
        heading: "Batasan tanggung jawab",
        paragraphs: [
          "Sejauh diizinkan hukum, BikininCV tidak bertanggung jawab atas kehilangan data, peluang, atau kerugian lain yang timbul dari penggunaan layanan.",
        ],
      },
      {
        heading: "Perubahan",
        paragraphs: [
          `Ketentuan ini dapat diperbarui. Tanggal di atas menunjukkan kapan terakhir diubah. Pertanyaan dapat dikirim ke ${CONTACT}.`,
        ],
      },
    ],
  },
}

function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-8 px-4 py-14 sm:px-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-4xl font-extrabold tracking-tight">{doc.title}</h1>
        <p className="text-sm text-muted-foreground">{doc.updated}</p>
      </header>
      <p className="text-lg">{doc.intro}</p>
      {doc.sections.map((section) => (
        <section key={section.heading} className="flex flex-col gap-3">
          <h2 className="text-xl font-bold">{section.heading}</h2>
          {section.paragraphs?.map((p) => (
            <p key={p} className="leading-relaxed text-muted-foreground">
              {p}
            </p>
          ))}
          {section.items ? (
            <ul className="flex list-disc flex-col gap-2 pl-5 leading-relaxed text-muted-foreground marker:text-brand">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}
    </article>
  )
}

export function PrivacyPage() {
  const { locale } = useI18n()
  return <LegalPage doc={PRIVACY[locale]} />
}

export function TermsPage() {
  const { locale } = useI18n()
  return <LegalPage doc={TERMS[locale]} />
}
