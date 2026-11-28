import { useId } from "react"

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Locale } from "@/features/resume/types"
import { useI18n } from "@/i18n"
import { cn } from "@/lib/utils"

const LANGUAGES: { value: Locale; code: string; name: string }[] = [
  { value: "id", code: "ID", name: "Bahasa Indonesia" },
  { value: "en", code: "EN", name: "English" },
]

/** Dropdown for the interface language, each option with its flag. */
export function LanguageToggle({ className }: { className?: string }) {
  const { t, locale, setLocale } = useI18n()
  const current = LANGUAGES.find((l) => l.value === locale) ?? LANGUAGES[0]
  return (
    <Select
      value={locale}
      onValueChange={(value) => setLocale(value as Locale)}
    >
      <SelectTrigger
        size="sm"
        aria-label={t.common.language}
        className={cn("gap-2", className)}
      >
        {/* The trigger shows the short code; the list shows full names. */}
        <SelectValue>
          <Flag locale={current.value} />
          <span lang={current.value}>{current.code}</span>
        </SelectValue>
      </SelectTrigger>
      <SelectContent position="popper" align="end">
        <SelectGroup>
          {LANGUAGES.map((l) => (
            <SelectItem key={l.value} value={l.value} lang={l.value}>
              <Flag locale={l.value} />
              {l.name}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

/**
 * Inline SVG flags: emoji flags show as plain letters on Windows.
 * EN uses the Union Jack.
 */
function Flag({ locale }: { locale: Locale }) {
  const id = useId()
  return (
    <svg
      viewBox={locale === "id" ? "0 0 3 2" : "0 0 60 30"}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      // Inline size: the Select's `[&_svg]:size-4` rule would square it.
      style={{ width: 20, height: 14 }}
      className="shrink-0 rounded-[2px] ring-1 ring-foreground/15"
    >
      {locale === "id" ? (
        <>
          <rect width="3" height="1" fill="#ce1126" />
          <rect y="1" width="3" height="1" fill="#fff" />
        </>
      ) : (
        <>
          <clipPath id={`${id}-t`}>
            <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
          </clipPath>
          <rect width="60" height="30" fill="#012169" />
          <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
          <path
            d="M0,0 L60,30 M60,0 L0,30"
            clipPath={`url(#${id}-t)`}
            stroke="#c8102e"
            strokeWidth="4"
          />
          <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
          <path d="M30,0 v30 M0,15 h60" stroke="#c8102e" strokeWidth="6" />
        </>
      )}
    </svg>
  )
}
