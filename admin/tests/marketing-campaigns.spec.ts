import { test, expect } from "@playwright/test";

test("admin marketing campaigns require explicit confirmation and show delivery progress", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let queued = 0;
  let drafts: Array<{
    id: string; subject: string; body: string; status: string;
    createdAt: string; queuedAt: string | null; dispatchedAt: string | null;
    queuedRecipientCount: number; acceptedEmailCount: number;
  }> = [];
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
        id: "admin", name: "Admin", email: "admin@example.invalid",
        isStaff: true, isSuperuser: true, adminRole: "super_admin",
      } };
    } else if (path.includes("/csrf/")) {
      data = { csrfToken: "test" };
    } else if (path.includes("/graphql/") && route.request().method() === "POST") {
      const { query, variables } = route.request().postDataJSON() as {
        query: string; variables?: { id?: string; subject?: string; body?: string };
      };
      if (query.includes("AdminMarketingCampaigns")) {
        data = { data: { adminMarketingAudienceCount: 2, adminMarketingCampaigns: drafts } };
      } else if (query.includes("CreateMarketingCampaign")) {
        const created = {
          id: "campaign-1", subject: variables?.subject || "", body: variables?.body || "",
          status: "draft", createdAt: "2026-10-27T21:00:00Z",
          queuedAt: null, dispatchedAt: null,
          queuedRecipientCount: 0, acceptedEmailCount: 0,
        };
        drafts = [created, ...drafts];
        data = { data: { createMarketingCampaign: { id: created.id } } };
      } else if (query.includes("QueueMarketingCampaign")) {
        queued += 1;
        drafts = drafts.map((item) =>
          item.id === variables?.id ? { ...item, status: "queued" } : item,
        );
        data = { data: { queueMarketingCampaign: { id: variables?.id, status: "queued" } } };
      } else if (query.includes("PlatformConfiguration")) {
        data = { data: { platformConfiguration: {
          marketplaceName: "Marketlift", supportEmail: "support@marketlift.com.br",
          allowNewRegistrations: true, allowSellerActivation: true,
          maintenanceMode: false, automatedListingFlagging: true,
          sellerVerificationRequired: true, defaultListingDurationDays: 90,
          minListingImages: 3, maxListingImages: 6, highRiskThreshold: 70,
          adminEmailOperationalAlerts: true, adminVerificationQueueAlerts: true,
          adminPaymentFailureAlerts: true,
        } } };
      } else if (query.includes("AdminAccess")) {
        data = { data: { adminStaff: [], adminInvitations: [] } };
      } else if (query.includes("AdminProductionReadiness")) {
        data = { data: { adminProductionReadiness: {
          ready: true, blockers: 0, warnings: 0, checkedAt: "2026-10-27T21:00:00Z", items: [],
        } } };
      } else {
        data = { data: { adminDashboard: {
          counts: {}, revenue: { today: 0, thisMonth: 0, total: 0,
            subscriptionTotal: 0, promotionTotal: 0 },
        }, notifications: [], unreadNotificationCount: 0 } };
      }
    }
    await route.fulfill({ status: 200, contentType: "application/json", headers, body: JSON.stringify(data) });
  });

  await page.goto("/settings");
  // Wait for the Settings section tabs, not the header's notifications bell.
  const sections = page.getByRole("complementary", { name: "Settings sections" });
  const notificationsTab = sections.getByRole("button", { name: "Notifications", exact: true });
  await expect(notificationsTab).toBeVisible();
  await notificationsTab.click();
  await expect(page.getByRole("heading", { name: "Marketing email campaigns" })).toBeVisible();
  await expect(page.getByText("2 eligible opted-in customers")).toBeVisible();
  await page.getByRole("textbox", { name: "Email subject" }).fill("New Marketlift features");
  await page.getByRole("textbox", { name: "Message (plain text)" }).fill("We've added new marketplace improvements.");
  await page.getByRole("button", { name: "Save campaign draft" }).click();
  await expect(page.getByText("New Marketlift features")).toBeVisible();
  expect(queued).toBe(0);
  await page.getByRole("button", { name: "Review & send" }).click();
  expect(queued).toBe(0);
  await page.getByRole("button", { name: "Confirm send to 2 opted-in customers" }).click();
  await expect(page.getByText("Awaiting dispatch")).toBeVisible();
  expect(queued).toBe(1);
});
