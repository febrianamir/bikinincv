import { expect, test, type Response } from "@playwright/test"

import {
  downloadPdf,
  makeResume,
  seedResumes,
  useLocale,
  waitForPreview,
} from "./helpers"

// The other tests block service workers (see playwright.config.ts).
test.use({ serviceWorkers: "allow" })

test.beforeEach(async ({ page }) => {
  await useLocale(page, "en")
})

test("links a manifest scoped to the app's own folder", async ({
  page,
  request,
}) => {
  await page.goto("./")
  const href = await page.locator('link[rel="manifest"]').getAttribute("href")
  expect(href).toBe("./manifest.webmanifest")

  const manifest = await (await request.get(href!)).json()
  // Relative, so an install at /tools/bikinincv/ covers only that folder.
  expect(manifest).toMatchObject({
    name: "BikininCV",
    id: "./",
    start_url: "./",
    scope: "./",
    display: "standalone",
  })
  for (const icon of manifest.icons) {
    expect((await request.get(icon.src)).ok(), icon.src).toBe(true)
  }
})

test("works offline after the first visit, PDF included", async ({
  page,
  context,
  baseURL,
  browserName,
}) => {
  test.skip(
    browserName !== "chromium",
    "Playwright reports service worker responses in Chromium only"
  )
  const resume = makeResume({ name: "Offline CV", sample: true })
  await seedResumes(page, [resume])
  await page.goto("./")

  // Ready means installed, i.e. the whole app is in the cache.
  const scope = await page.evaluate(
    async () => (await navigator.serviceWorker.ready).scope
  )
  expect(scope).toBe(baseURL)

  await context.setOffline(true)
  const responses: Response[] = []
  page.on("response", (r) => responses.push(r))

  await page.reload()
  await expect(page.locator("h1")).toBeVisible()
  await page.goto(`#/cv/${resume.id}`)
  await waitForPreview(page)
  const { pages } = await downloadPdf(page)
  expect(pages[0]).toContain("Andi Pratama")

  // Everything came from the cache, not the network.
  expect(responses.length).toBeGreaterThan(0)
  const fromNetwork = responses
    .filter((r) => !r.fromServiceWorker() && !r.url().startsWith("data:"))
    .map((r) => r.url())
  expect(fromNetwork).toEqual([])
})
