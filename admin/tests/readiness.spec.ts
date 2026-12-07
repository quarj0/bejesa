import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

const headers = {
  "Access-Control-Allow-Origin": "http://127.0.0.1:3102",
  "Access-Control-Allow-Credentials": "true",
  "Access-Control-Allow-Headers": "content-type,x-csrftoken",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
};
const timestamp = "2026-11-18T10:00:00.000Z";
const admin = { id: "admin", name: "Test Administrator", email: "admin@example.invalid", isStaff: true, isSuperuser: false, adminRole: "admin" };
const defaultData = {
  adminDashboard: { counts: { totalUsers: 12 }, revenue: {} },
  notifications: [],
  unreadNotificationCount: 0,
  adminMarkets: [],
  adminSellerPlanMarketPrices: [],
  adminPromotionMarketPrices: [],
};
type RequestBody = { query: string; variables: Record<string, unknown> };
type MockResponse = { body: unknown; status?: number };

async function mockAdmin(
  page: Page,
  handle: (path: string, body?: RequestBody) => MockResponse | undefined,
) {
  await page.route("http://127.0.0.1:8123/**", async (route) => {
    const request = route.request();
    if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    const path = new URL(request.url()).pathname;
    const requestBody = request.method() === "POST" ? request.postDataJSON() : undefined;
    const response = handle(path, requestBody);
    const body = response?.body ?? (
      path.includes("/csrf/") ? { csrfToken: "test" }
        : path.includes("/session/") ? { authenticated: true, user: admin }
          : { data: defaultData }
    );
    await route.fulfill({ status: response?.status ?? 200, contentType: "application/json", headers, body: JSON.stringify(body) });
  });
}

test("session outage keeps protected views closed and email verification restores the deep link", async ({ page }) => {
  let state: "unavailable" | "signed-out" | "signed-in" = "unavailable";
  let graphRequests = 0;
  await mockAdmin(page, (path, request) => {
    if (path.endsWith("/session/")) {
      if (state === "unavailable") return { status: 503, body: { detail: "Session temporarily unavailable." } };
      return { body: { authenticated: state === "signed-in", user: state === "signed-in" ? admin : null } };
    }
    if (path.endsWith("/admin-login/")) {
      return { status: 202, body: { verificationRequired: true, challengeId: "challenge-id", expiresIn: 300 } };
    }
    if (path.endsWith("/admin-login/verify/")) {
      expect(request).toEqual({ challengeId: "challenge-id", code: "123456" });
      state = "signed-in";
      return { body: { authenticated: true, user: admin } };
    }
    if (path === "/graphql/") graphRequests += 1;
    if (request?.query.includes("adminRecordPage")) {
      return { body: { data: { adminRecordPage: { totalCount: 0, adminUsers: [] } } } };
    }
  });

  await page.goto("/users?q=original");
  await expect(page.getByRole("heading", { name: "Could not verify your administrator session" })).toBeVisible();
  await expect(page.getByRole("searchbox")).toHaveCount(0);
  expect(graphRequests).toBe(0);
  state = "signed-out";
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  await expect(page).toHaveURL(/\/login\?next=%2Fusers%3Fq%3Doriginal/);
  await page.getByLabel("Email address").fill(admin.email);
  await page.getByRole("button", { name: "Continue with Email" }).click();
  await expect(page.getByText(/expires in 5 minutes/)).toBeVisible();
  await page.getByLabel(/Verification code/).fill("123456");
  await page.getByRole("button", { name: "Verify and sign in" }).click();
  await expect(page).toHaveURL(/\/users\?q=original$/);
  await expect(page.getByRole("searchbox")).toHaveValue("original");
});

test("finance staff see an access screen and send no report requests", async ({ page }) => {
  const reportRequests: string[] = [];
  await mockAdmin(page, (path, request) => {
    if (path.endsWith("/session/")) return { body: { authenticated: true, user: { ...admin, adminRole: "finance" } } };
    if (request?.query.includes("adminRecordPage") || request?.query.includes("AdminReportDetail")) reportRequests.push(request.query);
  });
  await page.goto("/reports/report-123");
  await expect(page.getByRole("heading", { name: "Access unavailable" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to dashboard" })).toBeVisible();
  expect(reportRequests).toEqual([]);
});

test("audit logs paginate and search on the server, and export spreadsheet-safe text", async ({ page }) => {
  const calls: Record<string, unknown>[] = [];
  await mockAdmin(page, (_path, request) => {
    if (!request?.query.includes("adminRecordPage")) return;
    calls.push(request.variables);
    const { q, offset } = request.variables;
    const event = {
      id: "audit-test",
      actorName: q ? "Matching actor" : `Actor at offset ${offset}`,
      action: "listing.update",
      targetLabel: "=1+1",
      targetType: "listing",
      targetId: "test-listing",
      createdAt: timestamp,
    };
    return { body: { data: { adminRecordPage: { totalCount: q ? 1 : 175, auditEvents: [event] } } } };
  });

  await page.goto("/activity?page=99");
  await expect(page).toHaveURL(/page=7$/);
  await expect(page.getByText("Actor at offset 150")).toBeVisible();
  await page.getByRole("button", { name: "Go to previous page" }).click();
  await expect(page.getByText("Actor at offset 125")).toBeVisible();
  await page.getByRole("searchbox", { name: /audit events/ }).fill("Matching actor");
  await expect(page.getByText("Matching actor", { exact: true })).toBeVisible();
  expect(calls.at(-1)).toMatchObject({ area: "activity", offset: 0, q: "Matching actor" });
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export this page" }).click();
  const csv = await readFile((await (await download).path())!, "utf8");
  expect(csv).toContain(",'=1+1,");
});

test("promotion purchases request only promotion payments and paginate beyond the first page", async ({ page }) => {
  const calls: Record<string, unknown>[] = [];
  await mockAdmin(page, (_path, request) => {
    if (!request?.query.includes("AdminPayments")) return;
    calls.push(request.variables);
    const { offset, limit } = request.variables;
    const count = offset === 0 ? Number(limit) : 1;
    const adminPayments = Array.from({ length: count }, (_, index) => ({
      id: `payment-${Number(offset) + index}`,
      reference: `PROMO-${Number(offset) + index}`,
      sellerId: "seller-1", sellerName: "Example seller", purpose: "promotion", method: "pix",
      status: "paid", amount: 45, currency: "BRL", provider: "stripe", createdAt: timestamp,
    }));
    return { body: { data: { adminPayments } } };
  });
  await page.goto("/promotions");
  await expect(page.getByText("PROMO-0", { exact: true })).toBeVisible();
  await expect(page.getByText("PROMO-25", { exact: true })).toHaveCount(0);
  const next = page.getByRole("button", { name: "Go to next page" });
  await next.click();
  await expect(page.getByText("PROMO-25", { exact: true })).toBeVisible();
  await expect(next).toBeDisabled();
  expect(calls.at(-1)).toMatchObject({ purpose: "promotion", limit: 26, offset: 25 });
});

test("failed record requests show retry instead of an empty or missing record", async ({ page }) => {
  let listFailed = true;
  let detailFailed = true;
  await mockAdmin(page, (_path, request) => {
    if (request?.query.includes("adminRecordPage")) {
      if (listFailed) return { status: 503, body: {} };
      return { body: { data: { adminRecordPage: { totalCount: 0, adminUsers: [] } } } };
    }
    if (request?.query.includes("AdminUserDetail")) {
      if (detailFailed) return { status: 503, body: {} };
      return { body: { data: { adminUser: null } } };
    }
  });
  await page.goto("/users");
  await expect(page.getByText("Records could not be loaded.")).toBeVisible();
  await expect(page.getByText("No results found")).toHaveCount(0);
  listFailed = false;
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  await expect(page.getByText("No results found")).toBeVisible();

  await page.goto("/users/unknown");
  await expect(page.getByRole("heading", { name: "Could not load this account" })).toBeVisible();
  detailFailed = false;
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Account not found" })).toBeVisible();
});

test("analytics reports a failed market change and retries with correctly scoped revenue", async ({ page }) => {
  let failBrazil = true;
  const analytics = {
    userGrowth: [{ date: "2026-11-18", value: 8 }], sellerGrowth: [], listingGrowth: [], revenue: [],
    categoryDistribution: [], planDistribution: [], verificationOutcomes: [], reportOutcomes: [], billingActivity: [],
    health: { paymentSuccessPercent: 0, openReportRatePercent: 0, activeListingPercent: 0, activeSellerPercent: 0 },
  };
  await mockAdmin(page, (path, request) => {
    if (path.endsWith("/session/")) return { body: { authenticated: true, user: { ...admin, adminRole: "support" } } };
    if (path === "/api/v1/market/") {
      return { body: { enabledMarkets: [{ code: "BR", countryName: "Brazil", locale: "pt-BR", currency: "BRL" }] } };
    }
    if (request?.query.includes("AdminAnalytics")) {
      if (!request.variables.countryCode) return { body: { data: { adminAnalytics: analytics } } };
      expect(request.variables.countryCode).toBe("BR");
      if (failBrazil) return { status: 503, body: {} };
      return { body: { data: { adminAnalytics: {
        ...analytics,
        userGrowth: [{ date: "2026-11-18", value: 4 }],
        revenue: [{ date: "2026-11-18", value: 91.7 }],
      } } } };
    }
  });
  await page.goto("/analytics");
  await expect(page.getByText("New users", { exact: true })).toBeVisible();
  await page.getByLabel("Market", { exact: true }).selectOption("BR");
  await expect(page.getByText("Analytics could not be loaded.")).toBeVisible();
  await expect(page.getByText("New users", { exact: true })).toHaveCount(0);
  failBrazil = false;
  await page.getByRole("button", { name: "Retry analytics" }).click();
  await expect(page.getByRole("heading", { name: "Paid revenue" })).toBeVisible();
  await expect(page.getByText(/R\$\s*91,70/, { exact: false })).toBeVisible();
});

test("bulk account changes keep only failed records selected for retry", async ({ page }) => {
  const accounts = ["one", "two"].map((id) => ({
    id, name: `Customer ${id}`, email: `${id}@example.invalid`, active: true,
    staff: false, suspended: false, deactivated: false, joinedAt: timestamp, location: null,
  }));
  const attempts: string[] = [];
  let failTwo = true;
  await mockAdmin(page, (_path, request) => {
    if (request?.query.includes("adminRecordPage")) {
      return { body: { data: { adminRecordPage: { totalCount: accounts.length, adminUsers: accounts } } } };
    }
    if (request?.query.includes("suspendAccount")) {
      const id = String(request.variables.id);
      attempts.push(id);
      if (id === "two" && failTwo) return { status: 503, body: {} };
      const account = accounts.find((item) => item.id === id)!;
      account.suspended = true;
      return { body: { data: { suspendAccount: { id } } } };
    }
  });
  await page.goto("/users");
  await page.getByRole("checkbox", { name: "Select all visible users" }).check();
  await page.getByRole("button", { name: "Suspend selected" }).click();
  const dialog = page.getByRole("dialog", { name: "Suspend selected users?" });
  await dialog.getByRole("textbox", { name: /Internal reason/ }).fill("Verified administrative test");
  await dialog.getByRole("button", { name: "Suspend users" }).click();
  await expect(dialog).toContainText("1 selected account");
  await expect(dialog.getByRole("textbox", { name: /Internal reason/ })).toHaveValue("Verified administrative test");
  failTwo = false;
  await dialog.getByRole("button", { name: "Suspend users" }).click();
  await expect(dialog).toBeHidden();
  expect(attempts.sort()).toEqual(["one", "two", "two"]);
});

test("a readiness outage leaves platform settings usable and can be retried independently", async ({ page }) => {
  let readinessFailed = true;
  await mockAdmin(page, (_path, request) => {
    if (request?.query.includes("query PlatformConfiguration")) {
      return { body: { data: { platformConfiguration: {
        marketplaceName: "Marketlift Test", supportEmail: "support@example.invalid",
        defaultListingDurationDays: 90, minListingImages: 3, maxListingImages: 6, highRiskThreshold: 70,
      } } } };
    }
    if (request?.query.includes("query AdminAccess")) {
      return { body: { data: { adminStaff: [], adminInvitations: [] } } };
    }
    if (request?.query.includes("query AdminProductionReadiness")) {
      if (readinessFailed) return { status: 503, body: {} };
      return { body: { data: { adminProductionReadiness: {
        ready: true, blockers: 0, warnings: 0, checkedAt: timestamp, items: [],
      } } } };
    }
  });
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "Platform information" })).toBeVisible();
  await expect(page.getByText("Marketlift Test", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Production readiness", exact: true }).click();
  await expect(page.getByText(/Readiness has not loaded|Readiness status unavailable|could not be loaded|not loaded/i).first()).toBeVisible();
  readinessFailed = false;
  await page.getByRole("button", { name: /Refresh/ }).click();
  await expect(page.getByText("No blocking production checks remain.", { exact: true })).toBeVisible();
});

test("a commerce outage does not display an empty orders feed or zero disputes", async ({ page }) => {
  let failed = true;
  await mockAdmin(page, (_path, request) => {
    if (request?.query.includes("query AdminCommerce(")) {
      if (failed) return { status: 503, body: {} };
      return { body: { data: {
        adminCommerceOrders: [], adminCommerceDisputes: [],
        adminCommerceSummary: { currencies: [], openDisputes: 7 },
      } } };
    }
    if (request?.query.includes("query AdminDeliveryRiders")) {
      return { body: { data: { adminDeliveryRiders: [] } } };
    }
    if (request?.query.includes("query CommerceAdminCategories")) {
      return { body: { data: { adminCategories: [] } } };
    }
  });
  await page.goto("/commerce");
  await expect(page.getByRole("alert").filter({ hasText: "Commerce data could not be loaded." })).toBeVisible();
  await expect(page.getByText("No commerce orders match this filter.")).toHaveCount(0);
  failed = false;
  await page.getByRole("button", { name: "Refresh", exact: true }).click();
  await expect(page.getByText("No commerce orders match this filter.")).toBeVisible();
  await expect(page.getByText("7", { exact: true })).toBeVisible();
});

for (const width of [320, 390]) {
  test(`long admin records fit a ${width}px viewport and keep actions reachable`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const name = "Seller".repeat(24);
    const title = "Listing".repeat(22);
    const subject = "Ticket".repeat(23);
    const email = `${"account".repeat(12)}@${"domain".repeat(10)}.example.invalid`;
    const message = "Message".repeat(48);
    const user = { id: "customer", name, email, active: true, staff: false, suspended: false, deactivated: false, joinedAt: timestamp, location: null };
    const listing = {
      id: "listing", slug: "fixture", title, description: message, price: 12345,
      category: "phones", categoryName: "Phones", condition: "used", location: null,
      images: [], seller: { id: "seller", name }, createdAt: timestamp, status: "published",
    };
    const ticket = {
      id: "ticket", reference: "REF-" + "12345".repeat(18), userName: name, userId: user.id, subject,
      category: "account", priority: "high", status: "open", createdAt: timestamp, updatedAt: timestamp, assignedTo: null,
      messages: [{ id: "message", senderName: name, body: message, internal: false, attachmentUrl: null, createdAt: timestamp }],
    };
    await mockAdmin(page, (path, request) => {
      if (path.endsWith("/session/")) return { body: { authenticated: true, user: { ...admin, name, email } } };
      if (request?.query.includes("adminRecordPage")) {
        return { body: { data: { adminRecordPage: {
          totalCount: 175, adminUsers: [user], adminListings: [listing],
          reports: [], moderationQueue: [], supportTickets: [ticket],
        } } } };
      }
      if (request?.query.includes("AdminUserDetail")) return { body: { data: { adminUser: user } } };
      if (request?.query.includes("AdminListingDetail")) return { body: { data: { adminListing: listing } } };
      if (request?.query.includes("query SupportTicket")) return { body: { data: { supportTicket: ticket } } };
      if (request?.query.includes("SupportAssignees")) return { body: { data: { adminStaff: [] } } };
    });

    const expectDocumentToFit = () => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const expectButtonToFit = async (name: string) => {
      const button = page.getByRole("button", { name, exact: true });
      await expect(button).toBeVisible();
      const bounds = (await button.boundingBox())!;
      expect(bounds.x).toBeGreaterThanOrEqual(0);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(width + 1);
    };

    await page.goto("/users");
    const table = page.getByRole("region", { name: "users table" });
    await expect(table.getByText(name, { exact: true })).toBeVisible();
    await expectDocumentToFit();
    expect(await table.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
    await table.focus();
    await expect(table).toBeFocused();

    await page.goto("/users/customer");
    await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
    await expectButtonToFit("Suspend account");
    await expectDocumentToFit();
    await page.getByRole("button", { name: "Administrator profile", exact: true }).click();
    await expect(page.getByRole("button", { name: "Sign out", exact: true })).toBeVisible();
    await expectDocumentToFit();

    await page.goto("/listings/listing");
    await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
    await expectButtonToFit("Remove listing");
    await expectDocumentToFit();

    await page.goto("/support/ticket");
    await expect(page.getByRole("heading", { name: subject, exact: true })).toBeVisible();
    await expect(page.getByText(message, { exact: true })).toBeVisible();
    await expectButtonToFit("Send reply");
    await expectDocumentToFit();
  });
}
