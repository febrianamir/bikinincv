import { Link, NavLink } from "react-router"

import { Button } from "@/components/ui/button"
import { useI18n } from "@/i18n"
import { cn } from "@/lib/utils"

import { LanguageToggle } from "./LanguageToggle"
import { Logo } from "./Logo"

export function SiteHeader() {
  const { t } = useI18n()
  return (
    <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur supports-backdrop-filter:bg-background/75">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link
          to="/"
          className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          <Logo />
        </Link>
        <nav
          aria-label="Main"
          className="ml-auto flex items-center gap-1 sm:gap-3"
        >
          <NavLink
            to="/cv"
            className={({ isActive }) =>
              cn(
                "rounded-md px-2 py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2",
                isActive && "text-foreground"
              )
            }
          >
            {t.nav.myCvs}
          </NavLink>
          <LanguageToggle />
          <Button asChild className="hidden sm:inline-flex">
            <Link to="/cv?new=1">{t.nav.createCv}</Link>
          </Button>
        </nav>
      </div>
    </header>
  )
}
