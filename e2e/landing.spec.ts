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
