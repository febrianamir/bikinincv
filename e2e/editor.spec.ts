import path from "node:path"
import { expect, test } from "@playwright/test"

import {
  makeResume,
  readStoredResumes,
  seedResumes,
  useLocale,
  waitForPreview,
  waitForSaved,
} from "./helpers"

test.beforeEach(async ({ page }) => {
  await useLocale(page, "en")
})

test("edits content and keeps it after a reload", async ({ page }) => {
  const resume = makeResume({ name: "My CV" })
  await seedResumes(page, [resume])
  await page.goto(`#/cv/${resume.id}`)
  await waitForPreview(page)

  await page.getByLabel("Full Name").fill("Siti Rahmawati")
  await page.getByLabel("Job Title").fill("Product Designer")
  await page.getByLabel("Email").fill("siti@example.com")

  await page.getByRole("button", { name: "Experience", exact: true }).click()
  await page.getByRole("button", { name: "Add Experience" }).click()
  const list = page.getByTestId("experience-list")
  await list.getByLabel("Position").fill("Senior Designer")
  await list.getByLabel("Company").fill("PT Kreatif")
  await list.getByLabel("I currently work here").check()
  await list
    .getByLabel("Description")
    .fill(
      "Led the design system.\n- Shipped 40 components\n- Cut handoff time by half"
    )

  await waitForSaved(page)
  await page.reload()
  await waitForPreview(page)

  await expect(page.getByLabel("Full Name")).toHaveValue("Siti Rahmawati")
  await page.getByRole("button", { name: "Experience", exact: true }).click()
  await expect(
    page.getByTestId("experience-list").getByLabel("Position")
  ).toHaveValue("Senior Designer")
  await expect(
    page.getByTestId("experience-list").getByLabel("I currently work here")
  ).toBeChecked()
  // While "current" is checked, the end date field is not shown.
  await expect(
    page.getByTestId("experience-list").getByLabel("End Date")
  ).toHaveCount(0)
})

test("hides a section and marks it in the form", async ({ page }) => {
  const resume = makeResume({ sample: true })
  await seedResumes(page, [resume])
  await page.goto(`#/cv/${resume.id}`)
  await waitForPreview(page)

  await page.getByRole("button", { name: "Professional Summary" }).click()
  await page.getByRole("switch", { name: "Show in CV" }).first().click()
  await expect(
    page.getByRole("button", { name: /Professional Summary.*Hidden from CV/ })
  ).toBeVisible()

  await waitForSaved(page)
  const stored = (await readStoredResumes(page))[resume.id]
  expect(stored.data.summary.style.is_visible).toBe(false)
})

test("reorders list items with the move buttons", async ({ page }) => {
  const resume = makeResume({ sample: true })
  await seedResumes(page, [resume])
  await page.goto(`#/cv/${resume.id}`)
  await waitForPreview(page)

  await page.getByRole("button", { name: "Skills", exact: true }).click()
  await page
    .getByRole("button", { name: "Move down: Operations Coordination" })
    .click()
  await waitForSaved(page)
  const skills = (await readStoredResumes(page))[
    resume.id
  ].data.skill.skills.map((s) => s.name)
  expect(skills.slice(0, 2)).toEqual(["SOP Writing", "Operations Coordination"])
})

test("changes layout and moves sections between columns", async ({ page }) => {
  const resume = makeResume({ sample: true, templateId: 1 })
  await seedResumes(page, [resume])
  await page.goto(`#/cv/${resume.id}`)
  await waitForPreview(page)
  await page.getByRole("tab", { name: "Design" }).click()

  const board = page.getByTestId("section-board")
  await page
    .getByRole("button", { name: "Move to Column 2: Languages" })
    .click()
  await expect(
    board.getByRole("list", { name: "Column 2" }).locator("[data-section]")
  ).toHaveCount(4)

  await page.getByRole("radio", { name: "One Column" }).click()
  await expect(board.getByRole("list")).toHaveCount(1)
  await expect(board.locator("[data-section]")).toHaveCount(6)

  await waitForSaved(page)
  await page.reload()
  await page.getByRole("tab", { name: "Design" }).click()
  await expect(page.getByTestId("section-board").getByRole("list")).toHaveCount(
    1
  )
})

test("moves the sidebar between left and right, keeping its sections", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (err) => errors.push(err.message))
  const resume = makeResume({ sample: true, templateId: 1 }) // sidebar left
  await seedResumes(page, [resume])
  await page.goto(`#/cv/${resume.id}`)
  await waitForPreview(page)
  await page.getByRole("tab", { name: "Design" }).click()

  const board = page.getByTestId("section-board")
  const column = (n: number) =>
    board.getByRole("list", { name: `Column ${n}` }).locator("[data-section]")
  // A custom arrangement: Languages moved out of the sidebar.
  await page
    .getByRole("button", { name: "Move to Column 2: Languages" })
    .click()
  await expect(column(1)).toHaveCount(2)

  const right = page.getByRole("radio", {
    name: "Two Columns, Sidebar on the Right",
  })
  await right.click()
  await expect(right).toBeChecked()
  // The sidebar's two sections are now in the right-hand column.
  await expect(column(1)).toHaveCount(4)
  await expect(column(2)).toHaveCount(2)
  await expect(column(2).first()).toHaveAttribute("data-section", "summary")

  const left = page.getByRole("radio", {
    name: "Two Columns, Sidebar on the Left",
  })
  await left.click()
  await expect(left).toBeChecked()
  await expect(column(1)).toHaveCount(2)
  await expect(column(1).first()).toHaveAttribute("data-section", "summary")

  await waitForSaved(page)
  const stored = (await readStoredResumes(page))[resume.id].data.resume_style
    .layout_config
  expect(stored.column_widths).toEqual(["35%", "58%"])
  expect(stored.columns.map((c) => c.items.length)).toEqual([2, 4])
  expect(errors).toEqual([])
})

test("switching templates keeps content and tracks customization", async ({
  page,
}) => {
  const resume = makeResume({ sample: true, templateId: 1 })
  await seedResumes(page, [resume])
  await page.goto(`#/cv/${resume.id}`)
  await waitForPreview(page)
  await page.getByRole("tab", { name: "Design" }).click()

  await page.getByRole("button", { name: "Change Template" }).click()
  const dialog = page.getByRole("dialog", { name: "Choose a Template" })
  await dialog.getByRole("radio", { name: "Template 5" }).click()
  await dialog.getByRole("button", { name: "Apply Template" }).click()

  await expect(page.getByText("Template 5", { exact: true })).toBeVisible()
  await expect(page.getByText("Customized")).toHaveCount(0)

  // Changing a design setting marks the CV as customized; reset clears it.
  await page.getByRole("radio", { name: "Dotted" }).click()
  await expect(page.getByText("Customized")).toBeVisible()
  await page.getByRole("button", { name: "Reset Design" }).click()
  await expect(page.getByText("Customized")).toHaveCount(0)

  await waitForSaved(page)
  const stored = (await readStoredResumes(page))[resume.id]
  expect(stored.templateId).toBe(5)
  expect(stored.data.resume_style.font_family).toBe("Times New Roman")
  expect(stored.data.header.name).toBe("Andi Pratama")
  expect(stored.data.experience.experiences).toHaveLength(2)
})

test("uploads a profile photo as a compressed square JPEG", async ({
  page,
}) => {
  const resume = makeResume({ sample: true })
  await seedResumes(page, [resume])
  await page.goto(`#/cv/${resume.id}`)
  await waitForPreview(page)

  await page
    .getByTestId("photo-input")
    .setInputFiles(path.join(import.meta.dirname, "fixtures/photo.png"))
  await expect(page.getByRole("img", { name: "Profile Photo" })).toBeVisible()
  await waitForSaved(page)

  const stored = (await readStoredResumes(page))[resume.id]
  expect(stored.photo.startsWith("data:image/jpeg")).toBe(true)
  const size = await page.evaluate(async (src) => {
    const img = new Image()
    img.src = src
    await img.decode()
    return [img.naturalWidth, img.naturalHeight]
  }, stored.photo)
  expect(size[0]).toBe(size[1])
  expect(size[0]).toBeLessThanOrEqual(400)

  await page.getByRole("button", { name: "Remove Photo" }).click()
  await waitForSaved(page)
  expect((await readStoredResumes(page))[resume.id].photo).toBe("")
})

test("preview updates its page count as content grows", async ({ page }) => {
  const resume = makeResume({ sample: true, templateId: 1 })
  await seedResumes(page, [resume])
  await page.goto(`#/cv/${resume.id}`)
  await waitForPreview(page)
  await expect(page.getByTestId("page-count")).toHaveText("1 page")

  await page.getByRole("button", { name: "Professional Summary" }).click()
  const longText = Array.from(
    { length: 60 },
    (_, i) => `Sentence number ${i + 1} adds more length to the summary.`
  ).join(" ")
  await page.getByLabel("Summary", { exact: true }).fill(longText)
  await expect(page.getByTestId("page-count")).toHaveText("2 pages", {
    timeout: 15_000,
  })
  await expect(page.getByTestId("pdf-preview").locator("canvas")).toHaveCount(2)
})
