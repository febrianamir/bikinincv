import { Link } from "react-router"

import { useI18n } from "@/i18n"

import { Logo } from "./Logo"

export function SiteFooter() {
  const { t } = useI18n()
  return (
    <footer className="border-t bg-desk">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div className="flex max-w-sm flex-col gap-3">
          <Logo className="text-base" />
          <p className="text-sm text-muted-foreground">{t.footer.tagline}</p>
        </div>
        <nav aria-label="Footer" className="flex gap-6 text-sm">
          <Link to="/cv" className="hover:underline">
            {t.nav.myCvs}
          </Link>
          <Link to="/privacy" className="hover:underline">
            {t.nav.privacy}
          </Link>
          <Link to="/terms" className="hover:underline">
            {t.nav.terms}
          </Link>
        </nav>
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-4 pb-8 text-xs text-muted-foreground sm:px-6">
        <span>
          © {new Date().getFullYear()} {t.footer.rights}
        </span>
        <span>
          {t.footer.madeBy}{" "}
          <a
            href="https://febrianamir.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Febrian Amir
          </a>
        </span>
      </div>
    </footer>
  )
}
