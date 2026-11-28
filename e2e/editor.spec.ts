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

  await page.getByLabel("Full name").fill("Siti Rahmawati")
  await page.getByLabel("Job title").fill("Product Designer")
  await page.getByLabel("Email").fill("siti@example.com")

  await page.getByRole("button", { name: "Experience", exact: true }).click()
  await page.getByRole("button", { name: "Add experience" }).click()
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

  await expect(page.getByLabel("Full name")).toHaveValue("Siti Rahmawati")
  await page.getByRole("button", { name: "Experience", exact: true }).click()
  await expect(
    page.getByTestId("experience-list").getByLabel("Position")
  ).toHaveValue("Senior Designer")
  await expect(
    page.getByTestId("experience-list").getByLabel("I currently work here")
  ).toBeChecked()
  // While "current" is checked, the end date field is not shown.
  await expect(
    page.getByTestId("experience-list").getByLabel("End date")
  ).toHaveCount(0)
})

test("hides a section and marks it in the form", async ({ page }) => {
  const resume = makeResume({ sample: true })
  await seedResumes(page, [resume])
  await page.goto(`#/cv/${resume.id}`)
  await waitForPreview(page)

  await page.getByRole("button", { name: "Professional summary" }).click()
  await page.getByRole("switch", { name: "Show in CV" }).first().click()
  await expect(
    page.getByRole("button", { name: /Professional summary.*Hidden from CV/ })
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
    .getByRole("button", { name: "Move to column 2: Languages" })
    .click()
  await expect(
    board.getByRole("list", { name: "Column 2" }).locator("[data-section]")
  ).toHaveCount(4)

  await page.getByRole("radio", { name: "One column" }).click()
  await expect(board.getByRole("list")).toHaveCount(1)
  await expect(board.locator("[data-section]")).toHaveCount(6)

  await waitForSaved(page)
  await page.reload()
  await page.getByRole("tab", { name: "Design" }).click()
  await expect(page.getByTestId("section-board").getByRole("list")).toHaveCount(
    1
  )
})

test("switching templates keeps content and tracks customization", async ({
  page,
}) => {
  const resume = makeResume({ sample: true, templateId: 1 })
  await seedResumes(page, [resume])
  await page.goto(`#/cv/${resume.id}`)
  await waitForPreview(page)
  await page.getByRole("tab", { name: "Design" }).click()

  await page.getByRole("button", { name: "Change template" }).click()
  const dialog = page.getByRole("dialog", { name: "Choose a template" })
  await dialog.getByRole("radio", { name: "Template 5" }).click()
  await dialog.getByRole("button", { name: "Apply template" }).click()

  await expect(page.getByText("Template 5", { exact: true })).toBeVisible()
  await expect(page.getByText("Customized")).toHaveCount(0)

  // Changing a design setting marks the CV as customized; reset clears it.
  await page.getByRole("radio", { name: "Dotted" }).click()
  await expect(page.getByText("Customized")).toBeVisible()
  await page.getByRole("button", { name: "Reset design" }).click()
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
  await expect(page.getByRole("img", { name: "Profile photo" })).toBeVisible()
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

  await page.getByRole("button", { name: "Remove photo" }).click()
  await waitForSaved(page)
  expect((await readStoredResumes(page))[resume.id].photo).toBe("")
})

test("preview updates its page count as content grows", async ({ page }) => {
  const resume = makeResume({ sample: true, templateId: 1 })
  await seedResumes(page, [resume])
  await page.goto(`#/cv/${resume.id}`)
  await waitForPreview(page)
  await expect(page.getByTestId("page-count")).toHaveText("1 page")

  await page.getByRole("button", { name: "Professional summary" }).click()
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
