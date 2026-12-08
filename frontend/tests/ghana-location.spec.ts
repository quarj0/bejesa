import { test, expect } from "@playwright/test";
import { mockApi, market, respond } from "./fixtures";

test("Ghana browsing location can be chosen without browser coordinates", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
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
  await page.route("**/api/v1/locations/cities/**", route => {
    const query = new URL(route.request().url()).searchParams;
    return respond(route, {
      countryCode: "GH", cities: query.get("state") === "AH" ? ["Kumasi", "Obuasi"] : ["Accra", "Tema"],
    });
  });
  await page.goto("/");
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.market)).toBe("GH");
  // The market provider defaults Ghana browsing to Accra, not the country label.
  const header = page.getByRole("banner");
  const trigger = header.getByRole("button", { name: "Accra", exact: true });
  await expect(trigger).toBeVisible();
  await trigger.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Ashanti", exact: true }).click();
  await dialog.getByRole("button", { name: "Kumasi", exact: true }).click();
  await expect(dialog).not.toBeVisible();
  const selected = header.getByRole("button", { name: "Kumasi", exact: true });
  await expect(selected).toBeVisible();
  await expect.poll(() => page.evaluate(() => {
    const stored = localStorage.getItem("marketlift.marketplaceLocation.GH");
    return stored ? JSON.parse(stored) : null;
  })).toMatchObject({ countryCode: "GH", state: "Ashanti", stateCode: "AH", city: "Kumasi" });
  await page.reload();
  await expect(selected).toBeVisible();
});
