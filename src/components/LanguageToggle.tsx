import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import type { Locale } from "@/features/resume/types"
import { useI18n } from "@/i18n"

/** Two-option ID/EN switch for the interface language. */
export function LanguageToggle({ className }: { className?: string }) {
  const { t, locale, setLocale } = useI18n()
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      size="sm"
      value={locale}
      onValueChange={(value) => value && setLocale(value as Locale)}
      aria-label={t.common.language}
      className={className}
    >
      <ToggleGroupItem value="id" aria-label="Bahasa Indonesia" lang="id">
        ID
      </ToggleGroupItem>
      <ToggleGroupItem value="en" aria-label="English" lang="en">
        EN
      </ToggleGroupItem>
    </ToggleGroup>
  )
}
