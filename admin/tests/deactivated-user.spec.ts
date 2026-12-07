import { test, expect } from "@playwright/test";

test("deactivated customer is not pending and an authorized administrator can restore the original account", async ({ page }) => {
  const original = {
    id: "original-customer-id",
    name: "Original Seller",
    email: "seller@example.invalid",
    phone: "+233241234567",
    active: false,
    staff: false,
    suspended: false,
    deactivated: true,
    joinedAt: "2026-10-20T10:00:00Z",
    location: { state: "Ashanti", stateCode: "AH", city: "Kumasi", district: null },
    sellerId: "original-seller-id",
    adminRole: null,
  };
  let state = { ...original };
  let restorations = 0;
  let failFirstRestoration = true;

  await page.route("http://127.0.0.1:8123/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    const headers = {
      "Access-Control-Allow-Origin": "http://127.0.0.1:3102",
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Allow-Headers": "content-type,x-csrftoken",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    };
    let data: unknown = {};
    if (path.includes("/session/")) {
      data = { authenticated: true, user: {
        id: "admin", name: "Support Admin", email: "admin@example.invalid",
        isStaff: true, isSuperuser: true, adminRole: "admin",
      } };
    } else if (path.includes("/csrf/")) {
      data = { csrfToken: "test" };
    } else if (path.includes("/graphql/") && route.request().method() === "POST") {
      const { query, variables } = route.request().postDataJSON() as {
        query: string; variables?: { id?: string; reason?: string };
      };
      if (query.includes("AdminUserDetail")) {
        data = { data: { adminUser: state } };
      } else if (query.includes("reactivateAccount")) {
        expect(variables?.id).toBe(original.id);
        expect(variables?.reason).toMatch(/owner verified/i);
        if (failFirstRestoration) {
          failFirstRestoration = false;
          return route.fulfill({
            status: 503, contentType: "application/json", headers, body: JSON.stringify({}),
          });
        }
        restorations += 1;
        state = { ...state, active: true, deactivated: false };
        data = { data: { reactivateAccount: { id: state.id } } };
      } else if (query.includes("adminRecordPage")) {
        data = { data: { adminRecordPage: {
          totalCount: 1, adminUsers: [state],
        } } };
      } else {
        data = { data: { adminDashboard: { counts: {},
          revenue: { today: 0, thisMonth: 0, total: 0, subscriptionTotal: 0, promotionTotal: 0 } },
          notifications: [], unreadNotificationCount: 0 } };
      }
    }
    await route.fulfill({
      status: 200, contentType: "application/json", headers, body: JSON.stringify(data),
    });
  });

  await page.goto("/users/original-customer-id");
  await expect(page.getByText("Deactivated", { exact: true }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Reactivate account" })).toBeVisible();
  await page.getByRole("button", { name: "Reactivate account" }).click();
  await page.getByRole("textbox", { name: /internal reason/i }).fill("Owner verified through support");
  const dialog = page.getByRole("dialog", { name: "Reactivate account?" });
  await dialog.getByRole("button", { name: "Reactivate account", exact: true }).click();
  await expect(page.getByText("Action failed", { exact: true })).toBeVisible();
  await expect(dialog.getByRole("textbox", { name: /internal reason/i })).toHaveValue("Owner verified through support");
  await dialog.getByRole("button", { name: "Reactivate account", exact: true }).click();
  await expect.poll(() => restorations).toBe(1);
  await expect(page.getByText("Active", { exact: true }).first()).toBeVisible();
  expect(state.id).toBe(original.id);
  expect(state.sellerId).toBe(original.sellerId);
});
