import { expect, test } from "@playwright/test"

import {
  downloadPdf,
  makeResume,
  seedResumes,
  useLocale,
  waitForPreview,
} from "./helpers"

test("a failed editor download shows a recovery screen, not a blank page", async ({
  page,
}) => {
  await useLocale(page, "en")
  const resume = makeResume({ name: "Blocked CV", sample: true })
  await seedResumes(page, [resume])

  // Simulate the lazily loaded editor chunk failing to download.
  let blocked = 0
  await page.route(/EditorPage-[\w-]+\.js$/, (route) => {
    blocked++
    return route.abort("failed")
  })
  // Counted as document requests: in Firefox the reload can start before the
  // first page's load event fires (while the service worker's register
  // script is still downloading), so load events would undercount.
  const loads: string[] = []
  page.on("request", (r) => {
    if (r.isNavigationRequest() && r.frame() === page.mainFrame())
      loads.push(r.url())
  })

  await page.goto(`#/cv/${resume.id}`)

  // One automatic reload is attempted, then the error screen stays up.
  await expect(page.getByText("Something went wrong")).toBeVisible()
  await expect(page.getByRole("button", { name: "Reload page" })).toBeVisible()
  expect(blocked).toBe(2)
  expect(loads).toHaveLength(2)

  // The rest of the app still works from here.
  await page.getByRole("link", { name: "Back to My CVs" }).click()
  await expect(page.getByTestId("resume-tile")).toContainText("Blocked CV")
})

test("the editor works in browsers without ES2025 iterator helpers", async ({
  page,
}) => {
  // Simulate an older browser (before Chrome 122 / Firefox 131 / Safari 18.4,
  // and Promise.withResolvers before Chrome 119): remove the globals before
  // any app code runs, both in the page and in the pdf.js worker.
  await page.addInitScript(() => {
    // @ts-expect-error -- deliberately removing built-ins
    delete globalThis.Iterator
    // @ts-expect-error -- deliberately removing built-ins
    delete Promise.withResolvers
  })
  let workerPatched = false
  await page.route(/pdf\.worker-[\w-]+\.js$/, async (route) => {
    const response = await route.fetch()
    workerPatched = true
    await route.fulfill({
      response,
      body:
        "delete self.Iterator; delete Promise.withResolvers;\n" +
        (await response.text()),
    })
  })
  await useLocale(page, "en")
  const resume = makeResume({ name: "Old browser CV", sample: true })
  await seedResumes(page, [resume])
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(e.message))

  await page.goto(`#/cv/${resume.id}`)
  await waitForPreview(page)
  const { pages } = await downloadPdf(page)
  expect(pages[0]).toContain("Andi Pratama")
  expect(workerPatched).toBe(true)
  expect(errors).toEqual([])
})
