import { useEffect } from "react"
import { create } from "zustand"
import { persist } from "zustand/middleware"

import type { Locale } from "@/features/resume/types"

import { en, type Dictionary } from "./en"
import { id } from "./id"

const DICTIONARIES: Record<Locale, Dictionary> = { en, id }

function detectLocale(): Locale {
  if (typeof navigator === "undefined") return "id"
  const langs = navigator.languages?.length
    ? navigator.languages
    : [navigator.language]
  for (const lang of langs) {
    if (lang?.toLowerCase().startsWith("id")) return "id"
    if (lang?.toLowerCase().startsWith("en")) return "en"
  }
  return "id"
}

interface SettingsState {
  locale: Locale
  setLocale: (locale: Locale) => void
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      locale: detectLocale(),
      setLocale: (locale) => set({ locale }),
    }),
    { name: "bikinincv:settings", version: 1 }
  )
)

/** Replaces {name} placeholders with values. */
export function format(
  template: string,
  vars: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match
  )
}

export interface PluralForms {
  one: string
  other: string
}

/** Picks the plural form for `count` and fills in {count}. */
export function plural(
  forms: PluralForms,
  count: number,
  locale: Locale
): string {
  const form =
    new Intl.PluralRules(locale).select(count) === "one"
      ? forms.one
      : forms.other
  return format(form, { count })
}

export function relativeTime(
  iso: string,
  locale: Locale,
  justNow: string
): string {
  const diffSec = (new Date(iso).getTime() - Date.now()) / 1000
  if (!Number.isFinite(diffSec)) return ""
  if (Math.abs(diffSec) < 45) return justNow
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" })
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 60 * 60 * 24 * 365],
    ["month", 60 * 60 * 24 * 30],
    ["week", 60 * 60 * 24 * 7],
    ["day", 60 * 60 * 24],
    ["hour", 60 * 60],
    ["minute", 60],
  ]
  for (const [unit, secs] of units) {
    if (Math.abs(diffSec) >= secs)
      return rtf.format(Math.round(diffSec / secs), unit)
  }
  return rtf.format(Math.round(diffSec / 60), "minute")
}

export function useI18n() {
  const locale = useSettings((s) => s.locale)
  const setLocale = useSettings((s) => s.setLocale)
  return {
    t: DICTIONARIES[locale],
    locale,
    setLocale,
    format,
    plural: (forms: PluralForms, count: number) => plural(forms, count, locale),
  }
}

/** Keeps <html lang> and the document title in sync with the UI language. */
export function useDocumentLocale() {
  const { t, locale } = useI18n()
  useEffect(() => {
    document.documentElement.lang = locale
    document.title = t.meta.title
  }, [locale, t])
}
