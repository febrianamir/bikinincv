import { expect, test, type Page } from "@playwright/test"

import { useLocale } from "./helpers"

const IPHONE_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"

/** Fires a stand-in for Chromium's install event; headless never fires one. */
async function offerInstall(page: Page, outcome: "accepted" | "dismissed") {
  await page.evaluate((outcome) => {
    const event = new Event("beforeinstallprompt", { cancelable: true })
    Object.assign(event, {
      prompt: async () => {
        document.documentElement.dataset.prompted = "yes"
      },
      userChoice: Promise.resolve({ outcome }),
    })
    window.dispatchEvent(event)
  }, outcome)
}

const installButton = (page: Page) =>
  page.getByRole("button", { name: "Install app" })

test.beforeEach(async ({ page }) => {
  await useLocale(page, "en")
})

test("no install button where the browser can't install", async ({ page }) => {
  await page.goto("./")
  await expect(page.locator("h1")).toBeVisible()
  await expect(installButton(page)).toHaveCount(0)
})

test("opens the browser's install dialog when it offers one", async ({
  page,
}) => {
  await page.goto("./")
  await offerInstall(page, "accepted")
  await installButton(page).click()

  await expect(page.locator("html")).toHaveAttribute("data-prompted", "yes")
  await expect(page.getByText("BikininCV is installed")).toBeVisible()
  await expect(installButton(page)).toHaveCount(0)
})

test("no install button inside the installed app", async ({ page }) => {
  // The installed app runs in standalone display mode.
  await page.addInitScript(() => {
    const matchMedia = window.matchMedia.bind(window)
    window.matchMedia = (query) =>
      query.includes("display-mode: standalone")
        ? ({
            matches: true,
            media: query,
            addEventListener() {},
            removeEventListener() {},
          } as unknown as MediaQueryList)
        : matchMedia(query)
  })
  await page.goto("./")
  await offerInstall(page, "accepted")
  await expect(page.locator("h1")).toBeVisible()
  await expect(installButton(page)).toHaveCount(0)
})

test.describe("on iPhone", () => {
  test.use({ userAgent: IPHONE_UA })

  test("shows the Add to Home Screen steps", async ({ page }) => {
    await page.goto("./")
    await installButton(page).click()
    const dialog = page.getByRole("dialog", { name: "Install BikininCV" })
    await expect(dialog).toContainText("Add to Home Screen")
    await expect(dialog.locator("li")).toHaveCount(3)
  })
})
