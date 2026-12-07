import { expect, test } from "@playwright/test";

test("mobile operational notifications fit the viewport and close after opening verification", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });

  const verification = {
    id: "didit-review-123", tier: 2, sellerId: "seller-123",
    sellerName: "Seller With A Very Long Registered Name",
    identityCountryCode: "BR", identityType: "cpf",
    identityMasked: "***.***.***-35", cpfMasked: "***.***.***-35",
    legalName: "Seller With A Very Long Registered Name",
    birthDate: "1990-06-15", documentType: null, documentFrontUrl: null,
    documentBackUrl: null, selfieUrl: null, status: "review",
    riskLevel: "low", riskFlags: [], automatedChecks: { liveness: "passed", face_match: "pending" },
    provider: "didit", providerResult: "Tier 2 requires provider review",
    submittedAt: "2026-10-27T10:21:00Z", consentedAt: "2026-10-27T10:21:00Z",
    reviewStartedAt: null, decidedAt: null, decisionNote: null,
  };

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
        id: "admin", name: "Test Admin", email: "admin@example.invalid",
        isStaff: true, isSuperuser: true, adminRole: "admin",
      } };
    } else if (path.includes("/csrf/")) {
      data = { csrfToken: "test" };
    } else if (path.includes("/graphql/")) {
      const body = route.request().method() === "POST" ? route.request().postDataJSON() as { query: string } : { query: "" };
      if (body.query.includes("AdminVerificationDetail")) {
        data = { data: { verification } };
      } else if (body.query.includes("markNotificationRead")) {
        data = { data: { markNotificationRead: true } };
      } else if (body.query.includes("AdminNotifications")) {
        data = { data: {
          notifications: [{
            id: "notification-123", type: "verification", title: "Seller verification needs review",
            body: "Tier 2 requires provider review.", createdAt: "2026-10-27T10:30:00Z",
            read: false, href: "/verifications/didit-review-123",
            data: { adminOperational: true },
          }],
          unreadNotificationCount: 1,
        } };
      } else {
        data = { data: {
          adminDashboard: {
            counts: {
              totalUsers: 10, totalSellers: 4, activeSellers: 3,
              verifiedSellers: 2, totalListings: 8, publishedListings: 6,
              listingsUnderReview: 1, rejectedListings: 0,
              reportedListings: 0, openReports: 0, pendingVerifications: 1,
              failedPayments: 0, recordedPayments: 0, openSupportTickets: 0,
              paidSubscriptions: 0,
            },
            revenue: {
              today: 0, thisMonth: 0, total: 0,
              subscriptionTotal: 0, promotionTotal: 0,
            },
          },
          adminMarkets: [], adminSellerPlanMarketPrices: [], adminPromotionMarketPrices: [],
        } };
      }
    }
    await route.fulfill({
      status: 200, contentType: "application/json", headers, body: JSON.stringify(data),
    });
  });

  await page.goto("/dashboard");
  const bell = page.getByRole("button", { name: /Notifications, 1 unread/i });
  await expect(bell).toBeVisible();
  await bell.click();

  const popover = page.getByRole("dialog", { name: "Operational notifications" });
  await expect(popover).toBeVisible();
  const bounds = await popover.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(360);
  await expect(page.getByRole("button", { name: "Mark all read" })).toBeVisible();

  await popover.getByRole("link", { name: /Seller verification needs review/ }).click();
  await expect(page).toHaveURL(/\/verifications\/didit-review-123$/);
  await expect(popover).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Refresh Didit result" })).toBeVisible();
  await expect(page.getByText("Tier 2 — payment identity")).toBeVisible();
  const hasOverflow = await page.evaluate(() =>
    document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
  );
  expect(hasOverflow).toBe(false);

  await page.getByRole("button", { name: /Notifications/ }).click();
  await expect(popover).toBeVisible();
  await page.getByRole("button", { name: "Close notifications" }).click();
  await expect(popover).toHaveCount(0);
});
