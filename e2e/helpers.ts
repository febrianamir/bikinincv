import { readFile } from "node:fs/promises"
import { expect, type Download, type Page } from "@playwright/test"
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs"

import { createEmptyResumeData } from "../src/features/resume/defaults"
import { withSampleContent } from "../src/features/resume/sample"
import { STORAGE_KEY } from "../src/features/resume/store-keys"
import { getTemplate } from "../src/features/resume/templates"
import type { Locale, Resume, ResumeData } from "../src/features/resume/types"

/** Sets the UI language before the app loads (only if the test hasn't changed it). */
export async function useLocale(page: Page, locale: Locale) {
  await page.addInitScript((loc) => {
    if (!localStorage.getItem("bikinincv:settings")) {
      localStorage.setItem(
        "bikinincv:settings",
        JSON.stringify({ state: { locale: loc }, version: 1 })
      )
    }
  }, locale)
}

let seq = 0

/** Builds a resume like the app would, optionally with example content. */
export function makeResume(opts: {
  name?: string
  templateId?: number
  locale?: Locale
  sample?: boolean
  edit?: (data: ResumeData) => void
}): Resume {
  const locale = opts.locale ?? "en"
  const template = getTemplate(opts.templateId ?? 1)
  let data = createEmptyResumeData(template.styles, locale)
  if (opts.sample) data = withSampleContent(data, locale)
  opts.edit?.(data)
  const now = new Date(Date.now() - seq * 1000).toISOString()
  seq++
  return {
    id: `test-${seq}-${Math.random().toString(36).slice(2, 8)}`,
    name: opts.name ?? "Test CV",
    templateId: template.id,
    data,
    photo: "",
    createdAt: now,
    updatedAt: now,
  }
}

/** Puts resumes into localStorage once, before the first page load. */
export async function seedResumes(page: Page, resumes: Resume[]) {
  const value = JSON.stringify({
    state: { resumes: Object.fromEntries(resumes.map((r) => [r.id, r])) },
    version: 1,
  })
  await page.addInitScript(
    ([key, v]) => {
      if (!sessionStorage.getItem("seeded")) {
        localStorage.setItem(key, v)
        sessionStorage.setItem("seeded", "1")
      }
    },
    [STORAGE_KEY, value] as const
  )
}

export async function readStoredResumes(
  page: Page
): Promise<Record<string, Resume>> {
  return page.evaluate((key) => {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw).state.resumes : {}
  }, STORAGE_KEY)
}

/** Waits for the debounced save to land in localStorage. */
export async function waitForSaved(page: Page) {
  await expect(page.getByTestId("save-status")).toHaveAttribute(
    "data-state",
    /saved|idle/
  )
}

export async function waitForPreview(page: Page) {
  await expect(
    page.getByTestId("pdf-preview").locator("canvas").first()
  ).toBeVisible({ timeout: 20_000 })
}

/** Text of each page of a PDF, extracted with pdf.js. */
export async function pdfPages(path: string): Promise<string[]> {
  const data = new Uint8Array(await readFile(path))
  const task = getDocument({ data, useSystemFonts: false })
  const doc = await task.promise
  const pages: string[] = []
  for (let n = 1; n <= doc.numPages; n++) {
    const content = await (await doc.getPage(n)).getTextContent()
    pages.push(
      content.items
        .map((item) =>
          "str" in item ? item.str + (item.hasEOL ? " " : "") : ""
        )
        .join("")
        .replace(/\s+/g, " ")
    )
  }
  await task.destroy()
  return pages
}

export interface PdfTextItem {
  str: string
  x: number
  y: number
  width: number
}

/** Positioned text runs on one page of a PDF, for layout checks. */
export async function pdfTextItems(
  path: string,
  pageNumber = 1
): Promise<PdfTextItem[]> {
  const data = new Uint8Array(await readFile(path))
  const task = getDocument({ data, useSystemFonts: false })
  const doc = await task.promise
  const content = await (await doc.getPage(pageNumber)).getTextContent()
  const items = content.items.flatMap((item) =>
    "str" in item && item.str.trim()
      ? [
          {
            str: item.str,
            x: item.transform[4],
            y: item.transform[5],
            width: item.width,
          },
        ]
      : []
  )
  await task.destroy()
  return items
}

export async function downloadPdf(
  page: Page
): Promise<{ download: Download; pages: string[] }> {
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /Download PDF|Unduh PDF/ }).click(),
  ])
  const path = await download.path()
  return { download, pages: await pdfPages(path) }
}
