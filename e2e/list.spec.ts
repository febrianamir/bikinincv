import { expect, test } from "@playwright/test"

import {
  makeResume,
  readStoredResumes,
  seedResumes,
  useLocale,
  waitForPreview,
} from "./helpers"

test.beforeEach(async ({ page }) => {
  await useLocale(page, "en")
})

test("creates a CV from a template and lists it", async ({ page }) => {
  await page.goto("#/cv")
  await expect(page.getByText("No CVs yet")).toBeVisible()

  await page.getByRole("button", { name: "New CV" }).first().click()
  const dialog = page.getByRole("dialog", { name: "Choose a template" })
  await dialog.getByRole("radio", { name: "Template 3" }).click()
  await expect(
    dialog.getByRole("radio", { name: "Template 3" })
  ).toHaveAttribute("aria-checked", "true")
  await dialog.getByRole("button", { name: "Create CV" }).click()

  await expect(page).toHaveURL(/#\/cv\/[\w-]+$/)
  await waitForPreview(page)
  await expect(page.getByRole("textbox", { name: "CV name" })).toHaveValue(
    "Untitled CV"
  )

  const stored = Object.values(await readStoredResumes(page))
  expect(stored).toHaveLength(1)
  expect(stored[0].templateId).toBe(3)

  await page.getByRole("link", { name: "Back to My CVs" }).click()
  await expect(page.getByTestId("resume-tile")).toHaveCount(1)
  await expect(page.getByTestId("resume-tile")).toContainText("Untitled CV")
})

test("landing page template link preselects that template", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByRole("link", { name: /Template 4/ }).click()
  const dialog = page.getByRole("dialog", { name: "Choose a template" })
  await expect(
    dialog.getByRole("radio", { name: "Template 4" })
  ).toHaveAttribute("aria-checked", "true")
})

test("renames, duplicates and deletes CVs, and changes survive a reload", async ({
  page,
}) => {
  await seedResumes(page, [makeResume({ name: "Backend role", sample: true })])
  await page.goto("#/cv")
  const tiles = page.getByTestId("resume-tile")
  await expect(tiles).toHaveCount(1)

  // Rename
  await page.getByRole("button", { name: "More actions: Backend role" }).click()
  await page.getByRole("menuitem", { name: "Rename" }).click()
  const nameInput = page.getByRole("dialog").getByLabel("CV name")
  await nameInput.fill("Platform engineer")
  await page.getByRole("dialog").getByRole("button", { name: "Save" }).click()
  await expect(tiles.first()).toContainText("Platform engineer")

  // Duplicate
  await page
    .getByRole("button", { name: "More actions: Platform engineer" })
    .click()
  await page.getByRole("menuitem", { name: "Duplicate" }).click()
  await expect(tiles).toHaveCount(2)
  await expect(page.getByText("Platform engineer (copy)")).toBeVisible()

  // Delete the original, with confirmation
  await page
    .getByRole("button", {
      name: "More actions: Platform engineer",
      exact: true,
    })
    .click()
  await page.getByRole("menuitem", { name: "Delete" }).click()
  const confirm = page.getByRole("alertdialog")
  await expect(confirm).toContainText("“Platform engineer” will be removed")
  await confirm.getByRole("button", { name: "Delete" }).click()
  await expect(tiles).toHaveCount(1)

  await page.reload()
  await expect(tiles).toHaveCount(1)
  await expect(tiles.first()).toContainText("Platform engineer (copy)")
})

test("shows a not-found state for unknown CV ids", async ({ page }) => {
  await page.goto("#/cv/does-not-exist")
  await expect(page.getByText("CV not found")).toBeVisible()
  await page.getByRole("link", { name: "Back to My CVs" }).click()
  await expect(page).toHaveURL(/#\/cv$/)
})

test("recovers from corrupt storage without crashing", async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("corrupted")) {
      localStorage.setItem("bikinincv:v1", "{not json")
      sessionStorage.setItem("corrupted", "1")
    }
  })
  await page.goto("#/cv")
  await expect(page.getByText("No CVs yet")).toBeVisible()
  const backedUp = await page.evaluate(() =>
    Object.keys(localStorage).some((k) => k.startsWith("bikinincv:corrupt:"))
  )
  expect(backedUp).toBe(true)
})
