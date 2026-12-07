import { test, expect, type Page } from "@playwright/test";

async function setup(page: Page, enabled: boolean, fail = false) {
  const state = { enabled, fail };
  await page.route("http://127.0.0.1:8123/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    const headers = {
      "Access-Control-Allow-Origin": "http://127.0.0.1:3102",
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Allow-Headers": "content-type,x-csrftoken",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    };
    let data: unknown = {};
    let status = 200;
    if (route.request().method() === "OPTIONS") data = {};
    else if (path.includes("/session/")) data = { authenticated: true, user: { id: "admin", name: "Test Admin", email: "admin@example.invalid", isStaff: true, isSuperuser: true, adminRole: "admin" } };
    else if (path.includes("/csrf/")) data = { csrfToken: "test" };
    else if (path.includes("/market/")) {
      status = state.fail ? 503 : 200;
      data = { commerce: { enabled: state.enabled, provider: "stripe" }, enabledMarkets: [{ code: "BR", commerceEnabled: state.enabled }], payments: { enabled: false, provider: "mercado_pago" } };
    } else if (path.includes("/graphql/")) {
      data = { data: {
        adminMarkets: [{ code: "BR", countryName: "Brazil", locale: "pt-BR", currency: "BRL", currencySymbol: "R$", timezone: "America/Sao_Paulo", paymentProvider: "mercado_pago", paymentMethods: ["pix", "card"], identityProvider: "didit", identityLabel: "CPF", identityKey: "cpf", locationMode: "catalog", isEnabled: true, isDefault: true, sortOrder: 0, pricingReady: true, pricingIssues: [], paymentReady: false, paymentReadinessMessage: "Seller billing is unavailable.", identityReady: true, identityReadinessMessage: "Didit is configured.", launchReady: true, launchIssues: [] }],
        adminSellerPlanMarketPrices: [], adminPromotionMarketPrices: [], plans: [], promotionOptions: [], notifications: [], unreadNotificationCount: 0,
      } };
    }
    await route.fulfill({ status, contentType: "application/json", headers, body: JSON.stringify(data) });
  });
  return state;
}

test("Stripe listing payments stay enabled when legacy seller billing is disabled, and refresh uses current status", async ({ page }) => {
  const state = await setup(page, true);
  await page.goto("/markets");
  const checkout = page.getByRole("region", { name: "Stripe listing payments" });
  await expect(checkout.getByRole("status")).toHaveText("Enabled");
  await expect(checkout).toContainText("Tier 2 identity verification and Stripe onboarding");
  await expect(page.getByText("Seller billing is unavailable.", { exact: true })).toBeVisible();
  await expect(page.getByRole("option", { name: /Inactive seller billing: Mercado Pago/ })).toHaveCount(1);
  state.enabled = false;
  await checkout.getByRole("button", { name: "Refresh payment status" }).click();
  await expect(checkout.getByRole("status")).toHaveText("Disabled");
});

test("disabled Stripe checkout is reported independently of historical billing", async ({ page }) => {
  await setup(page, false);
  await page.goto("/markets");
  const checkout = page.getByRole("region", { name: "Stripe listing payments" });
  await expect(checkout.getByRole("status")).toHaveText("Disabled");
  await expect(checkout).toContainText("configuration is incomplete");
});

test("a capability lookup failure does not claim payments are disabled or enabled", async ({ page }) => {
  await setup(page, true, true);
  await page.goto("/markets");
  const checkout = page.getByRole("region", { name: "Stripe listing payments" });
  await expect(checkout.getByRole("status")).toHaveText("Status unavailable");
  await expect(checkout.getByRole("button", { name: "Refresh payment status" })).toBeEnabled();
});
