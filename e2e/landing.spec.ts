import { expect, test } from "@playwright/test"

import { useLocale } from "./helpers"

test.beforeEach(async ({ page }) => {
  await useLocale(page, "en")
})

test("“See templates” scrolls to the templates section", async ({ page }) => {
  await page.goto("/")
  const heading = page.getByRole("heading", { name: "Professional templates" })
  await expect(heading).not.toBeInViewport()

  await page.getByRole("button", { name: "See templates" }).click()

  await expect(heading).toBeInViewport()
  await expect(page.locator("#templates")).toBeFocused()
  // The hash route must not change, or the router shows "Page not found".
  expect(new URL(page.url()).hash).toBe("")
  await expect(page.getByText("Page not found")).toHaveCount(0)
})

test("skip link moves focus to the main content", async ({ page }) => {
  await page.goto("#/privacy")
  await page.keyboard.press("Tab")
  const skip = page.getByRole("link", { name: "Skip to content" })
  await expect(skip).toBeFocused()
  await page.keyboard.press("Enter")

  await expect(page.locator("main")).toBeFocused()
  await expect(page).toHaveURL(/#\/privacy$/)
  await expect(
    page.getByRole("heading", { name: "Privacy policy" })
  ).toBeVisible()
})

test("the hero editor shows typed details and starts a CV with them", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByLabel("Full Name").fill("Siti Rahmawati")
  await page.getByLabel("Job Title").fill("Product Designer")
  // The sheet and the panel's top bar both take the typed name.
  await expect(page.getByText("Siti Rahmawati", { exact: true })).toHaveCount(2)
  await expect(page.getByText("Andi Pratama", { exact: true })).toHaveCount(0)

  // Pick another template on the Design tab; the form must still submit.
  await page.getByRole("tab", { name: "Design" }).click()
  await page.getByRole("radio", { name: "Template 3" }).click()
  await page.getByRole("button", { name: "Create your CV" }).first().click()

  await expect(page).toHaveURL(/#\/cv\/[\w-]+$/)
  await expect(page.getByLabel("CV Name")).toHaveValue("Siti Rahmawati")
  await expect(page.getByLabel("Full Name")).toHaveValue("Siti Rahmawati")
  await expect(page.getByLabel("Job Title")).toHaveValue("Product Designer")
  await page.getByRole("tab", { name: "Design" }).click()
  await expect(page.getByText("Template 3", { exact: true })).toBeVisible()
})

test("an untouched hero opens the template picker", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: "Create your CV" }).first().click()
  await expect(
    page.getByRole("dialog", { name: "Choose a Template" })
  ).toBeVisible()
})

test("a template chosen below starts the CV with the hero's details", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByLabel("Full Name").fill("Siti Rahmawati")
  await page.getByRole("link", { name: "Template 4 preview" }).click()

  await expect(page).toHaveURL(/#\/cv\/[\w-]+$/)
  await expect(page.getByLabel("Full Name")).toHaveValue("Siti Rahmawati")
  await page.getByRole("tab", { name: "Design" }).click()
  await expect(page.getByText("Template 4", { exact: true })).toBeVisible()
})
