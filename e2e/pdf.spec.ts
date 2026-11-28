import { expect, test } from "@playwright/test"

import {
  downloadPdf,
  makeResume,
  seedResumes,
  useLocale,
  waitForPreview,
} from "./helpers"

test.beforeEach(async ({ page }) => {
  await useLocale(page, "en")
})

test("downloads a real PDF with selectable text", async ({ page }) => {
  const resume = makeResume({ name: "Andi - Ops", sample: true, templateId: 1 })
  await seedResumes(page, [resume])
  await page.goto(`#/cv/${resume.id}`)
  await waitForPreview(page)

  const { download, pages } = await downloadPdf(page)
  expect(download.suggestedFilename()).toBe("Andi - Ops.pdf")
  expect(pages).toHaveLength(1)
  const text = pages[0]
  for (const expected of [
    "Andi Pratama",
    "Operations & Administration Coordinator",
    "SUMMARY",
    "EXPERIENCE",
    "Operations Coordinator",
    "Wrote, rolled out and maintained standard operating procedures (SOPs).",
    "09/2022 - Present",
    "Hasanuddin University - Bachelor in Management",
  ]) {
    expect(text).toContain(expected)
  }
})

test("fixed PDF words follow the CV language", async ({ page }) => {
  const resume = makeResume({ sample: true, locale: "id", templateId: 2 })
  await seedResumes(page, [resume])
  await page.goto(`#/cv/${resume.id}`)
  await waitForPreview(page)

  let { pages } = await downloadPdf(page)
  expect(pages[0]).toContain("09/2022 - Sekarang")
  expect(pages[0]).toContain("Universitas Hasanuddin - S1 Manajemen")

  await page.getByRole("tab", { name: "Design" }).click()
  await page
    .getByRole("radiogroup", { name: "CV Language" })
    .getByRole("radio", { name: "English" })
    .click()
  ;({ pages } = await downloadPdf(page))
  expect(pages[0]).toContain("09/2022 - Present")
})

test("both columns of a two-column CV continue onto page 2", async ({
  page,
}) => {
  const resume = makeResume({
    sample: true,
    templateId: 1, // sidebar on the left
    edit: (data) => {
      const skills = data.skill.skills
      data.skill.skills = Array.from({ length: 40 }, (_, i) => ({
        ...skills[i % skills.length],
        name: `Skill ${i + 1}`,
      }))
      const jobs = data.experience.experiences
      data.experience.experiences = Array.from({ length: 8 }, (_, i) => ({
        ...jobs[i % jobs.length],
        position: `Position ${i + 1}`,
      }))
    },
  })
  await seedResumes(page, [resume])
  await page.goto(`#/cv/${resume.id}`)
  await waitForPreview(page)

  const { pages } = await downloadPdf(page)
  expect(pages.length).toBeGreaterThanOrEqual(2)
  // Page 1 holds the start of both columns.
  expect(pages[0]).toContain("Skill 1 ")
  expect(pages[0]).toContain("Position 1")
  // Page 2 continues both columns rather than finishing one first.
  expect(pages[1]).toContain("Skill 40")
  expect(pages[1]).toMatch(/Position [5-8]/)
  // Every item made it into the PDF exactly once.
  const all = pages.join(" ")
  for (let i = 1; i <= 8; i++)
    expect(all.split(`Position ${i} `).length - 1).toBe(1)
})

test("a section ending near the page bottom stays on its page", async ({
  page,
}) => {
  // With these lengths Experience ends just above the bottom of page 1. It
  // used to jump to page 2 whole, because react-pdf counted the gap below it.
  const resume = makeResume({
    sample: true,
    templateId: 2, // one column
    edit: (data) => {
      data.summary.text = Array(8)
        .fill("Experienced coordinator running operations across branches.")
        .join(" ")
      data.experience.experiences[0].description = Array.from(
        { length: 24 },
        (_, i) => `- Bullet point number ${i + 1} describing an achievement.`
      ).join("\n")
    },
  })
  await seedResumes(page, [resume])
  await page.goto(`#/cv/${resume.id}`)
  await waitForPreview(page)

  const { pages } = await downloadPdf(page)
  expect(pages[0]).toContain("EXPERIENCE")
  expect(pages[0]).toContain("Bullet point number 24 ")
})

test("hidden sections are left out of the PDF", async ({ page }) => {
  const resume = makeResume({
    sample: true,
    edit: (data) => {
      data.certificate.style.is_visible = false
    },
  })
  await seedResumes(page, [resume])
  await page.goto(`#/cv/${resume.id}`)
  await waitForPreview(page)
  const { pages } = await downloadPdf(page)
  expect(pages[0]).not.toContain("CERTIFICATES")
  expect(pages[0]).not.toContain("Office Administration Training")
})

test("renders names outside basic Latin with embedded fonts", async ({
  page,
}) => {
  const resume = makeResume({
    sample: true,
    edit: (data) => {
      data.header.name = "Łukasz Nguyễn"
    },
  })
  await seedResumes(page, [resume])
  await page.goto(`#/cv/${resume.id}`)
  await waitForPreview(page)
  const { pages } = await downloadPdf(page)
  expect(pages[0]).toContain("Łukasz Nguyễn")
})
