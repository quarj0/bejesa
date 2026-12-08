import { test, expect } from "@playwright/test";
import { mockApi, market, respond } from "./fixtures";

test("Ghana browsing location can be chosen without browser coordinates", async ({ page }) => {
  await mockApi(page);
  const ghana = {
    ...market, code: "GH", countryCode: "GH", countryName: "Ghana",
    locale: "en-GH", currency: "GHS", currencySymbol: "GH₵", dialCode: "+233",
    locationMode: "geocoder", paymentProvider: "paystack", identityLabel: "Ghana Card",
  };
  await page.route("**/api/v1/market/", route => respond(route, {
    active: ghana, enabledMarkets: [ghana], payments: { enabled: false },
    identityVerification: { enabled: false },
  }));
  await page.route("**/api/v1/locations/states/**", route => respond(route, {
    countryCode: "GH", states: [{ code: "AH", name: "Ashanti" }, { code: "AA", name: "Greater Accra" }],
  }));
  await page.route("**/api/v1/locations/cities/**", route => respond(route, {
    countryCode: "GH", cities: ["Kumasi", "Obuasi"],
  }));
  await page.goto("/");
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.market)).toBe("GH");
  await page.getByRole("button", { name: "Ghana", exact: true }).first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Ashanti", exact: true }).click();
  await dialog.getByRole("button", { name: "Kumasi", exact: true }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page.getByRole("button", { name: "Kumasi", exact: true }).first()).toBeVisible();
});
