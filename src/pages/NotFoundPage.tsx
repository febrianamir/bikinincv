import { Link } from "react-router"

import { Button } from "@/components/ui/button"
import { useI18n } from "@/i18n"

export function NotFoundPage() {
  const { t } = useI18n()
  return (
    <div className="mx-auto flex max-w-xl flex-col items-start gap-4 px-4 py-24 sm:px-6">
      <h1 className="text-4xl font-extrabold tracking-tight">
        {t.notFound.title}
      </h1>
      <p className="text-muted-foreground">{t.notFound.body}</p>
      <Button asChild>
        <Link to="/">{t.notFound.home}</Link>
      </Button>
    </div>
  )
}
