import { readFile } from "node:fs/promises"
import { expect, test } from "@playwright/test"

import {
  makeResume,
  readStoredResumes,
  seedResumes,
  useLocale,
} from "./helpers"

test("exports a backup and imports it into an empty browser", async ({
  page,
}) => {
  await useLocale(page, "en")
  const originals = [
    makeResume({ name: "First CV", sample: true }),
    makeResume({ name: "Second CV", templateId: 4 }),
  ]
  await seedResumes(page, originals)
  await page.goto("#/cv")
  await expect(page.getByTestId("resume-tile")).toHaveCount(2)

  await page.getByRole("button", { name: "Backup", exact: true }).click()
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("menuitem", { name: "Export backup" }).click(),
  ])
  expect(download.suggestedFilename()).toMatch(
    /^bikinincv-backup-\d{4}-\d{2}-\d{2}\.json$/
  )
  const backupPath = await download.path()
  const backup = JSON.parse(await readFile(backupPath, "utf8"))
  expect(backup.format).toBe("bikinincv-backup")
  expect(backup.resumes).toHaveLength(2)

  // Simulate a fresh browser.
  await page.evaluate(() => localStorage.removeItem("bikinincv:v1"))
  await page.reload()
  await expect(page.getByText("No CVs yet")).toBeVisible()

  await page.getByTestId("import-input").setInputFiles(backupPath)
  await expect(page.getByText("Imported 2 CVs")).toBeVisible()
  await expect(page.getByTestId("resume-tile")).toHaveCount(2)

  await expect
    .poll(async () => Object.keys(await readStoredResumes(page)).length)
    .toBe(2)
  const stored = Object.values(await readStoredResumes(page))
  const byName = Object.fromEntries(stored.map((r) => [r.name, r]))
  expect(byName["First CV"].data).toEqual(originals[0].data)
  expect(byName["Second CV"].templateId).toBe(4)
})

test("rejects files that aren't backups", async ({ page }) => {
  await useLocale(page, "en")
  await page.goto("#/cv")
  await page.getByTestId("import-input").setInputFiles({
    name: "notes.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ hello: "world" })),
  })
  await expect(
    page.getByText("That file isn't a BikininCV backup.")
  ).toBeVisible()
  await page.getByTestId("import-input").setInputFiles({
    name: "broken.json",
    mimeType: "application/json",
    buffer: Buffer.from("{oops"),
  })
  await expect(page.getByText("That file isn't valid JSON.")).toBeVisible()
})

test("language toggle switches the interface and is remembered", async ({
  page,
}) => {
  await useLocale(page, "en")
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Make a CV that gets read."
  )
  await expect(page.locator("html")).toHaveAttribute("lang", "en")

  await page.getByRole("combobox", { name: "Language" }).click()
  await page.getByRole("option", { name: "Bahasa Indonesia" }).click()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Bikin CV yang dilirik HR."
  )
  await expect(page.locator("html")).toHaveAttribute("lang", "id")

  await page.reload()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Bikin CV yang dilirik HR."
  )
  await page.getByRole("link", { name: "CV Saya" }).first().click()
  await expect(page.getByRole("heading", { name: "CV Saya" })).toBeVisible()
})

test("new CVs use section titles in the interface language", async ({
  page,
}) => {
  await useLocale(page, "id")
  await page.goto("#/cv")
  await page.getByRole("button", { name: "CV Baru" }).first().click()
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Buat CV" })
    .click()
  await expect(page).toHaveURL(/#\/cv\/[\w-]+$/)
  await expect
    .poll(async () => Object.keys(await readStoredResumes(page)).length)
    .toBe(1)
  const stored = Object.values(await readStoredResumes(page))[0]
  expect(stored.data.experience.title).toBe("Pengalaman")
  expect(stored.data.resume_style.content_language).toBe("id")
})

test("other tabs pick up changes made in this one", async ({
  page,
  context,
}) => {
  await useLocale(page, "en")
  const resume = makeResume({ name: "Shared CV" })
  await seedResumes(page, [resume])
  await page.goto("#/cv")
  const other = await context.newPage()
  await other.goto("#/cv")
  await expect(other.getByText("Shared CV")).toBeVisible()

  await page.getByRole("button", { name: "More actions: Shared CV" }).click()
  await page.getByRole("menuitem", { name: "Rename" }).click()
  await page.getByRole("dialog").getByLabel("CV name").fill("Renamed elsewhere")
  await page.getByRole("dialog").getByRole("button", { name: "Save" }).click()

  await expect(other.getByText("Renamed elsewhere")).toBeVisible()
})
