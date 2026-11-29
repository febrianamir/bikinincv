import { Font } from "@react-pdf/renderer"

import type { FontFamily } from "@/features/resume/types"

// Fonts embedded in the PDF. "Arial" and "Times New Roman" can't be embedded
// legally, so they map to the metric-compatible Arimo and Tinos.
//
// Fontsource ships each font split into Unicode subsets. Each subset is
// registered as its own family and listed as a fallback chain, so text in
// Latin Extended ("Łukasz") or Vietnamese ("Nguyễn") still renders with
// embedded glyphs.

export const FONT_SUBSETS = ["latin", "latin-ext", "vietnamese"] as const
type Subset = (typeof FONT_SUBSETS)[number]
type Weight = 400 | 500 | 600 | 700
type Style = "normal" | "italic"
type FontKey = "roboto" | "inter" | "arimo" | "tinos"

export type FontFileKey = `${FontKey}-${Subset}-${Weight}-${Style}`
export type FontSources = Partial<Record<FontFileKey, string>>

const FAMILIES: Record<FontKey, { name: string; weights: readonly Weight[] }> =
  {
    roboto: { name: "Roboto", weights: [400, 500, 600, 700] },
    inter: { name: "Inter", weights: [400, 500, 600, 700] },
    arimo: { name: "Arimo", weights: [400, 500, 600, 700] },
    // Tinos ships only regular and bold; medium/semibold use bold.
    tinos: { name: "Tinos", weights: [400, 700] },
  }

const familyName = (key: FontKey, subset: Subset) =>
  subset === "latin" ? FAMILIES[key].name : `${FAMILIES[key].name}-${subset}`

const chain = (key: FontKey) => FONT_SUBSETS.map((s) => familyName(key, s))

export const PDF_FONT_FAMILY: Record<FontFamily, string[]> = {
  Roboto: chain("roboto"),
  Inter: chain("inter"),
  Arial: chain("arimo"),
  "Times New Roman": chain("tinos"),
}

let registered = false

export function registerFonts(sources: FontSources) {
  if (registered) return
  registered = true

  for (const key of Object.keys(FAMILIES) as FontKey[]) {
    const { weights } = FAMILIES[key]
    for (const subset of FONT_SUBSETS) {
      const fonts: { src: string; fontWeight: number; fontStyle: Style }[] = []
      for (const weight of [400, 500, 600, 700] as const) {
        const fileWeight: Weight = weights.includes(weight)
          ? weight
          : weight < 500
            ? 400
            : 700
        for (const style of ["normal", "italic"] as const) {
          // Subsets without an italic file fall back to the upright one.
          const src =
            sources[`${key}-${subset}-${fileWeight}-${style}`] ??
            sources[`${key}-${subset}-${fileWeight}-normal`]
          if (src) fonts.push({ src, fontWeight: weight, fontStyle: style })
        }
      }
      if (fonts.length)
        Font.register({ family: familyName(key, subset), fonts })
    }
  }

  // Never split words with hyphens; CVs read better with whole words.
  Font.registerHyphenationCallback((word) => [word])
}
