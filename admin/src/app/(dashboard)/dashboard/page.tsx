"use client";
import { SafeLink } from "@/components/ui/safe-link";
import { KpiCard } from "@/components/ui/kpi-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { useAdminData } from "@/components/admin/admin-data-provider";
import { Icons } from "@/lib/icons";
import { DashboardActivityCard } from "@/components/admin/dashboard-activity-card";
import { MarketplaceImage } from "@/components/admin/marketplace-image";
import type { AdminArea } from "@/lib/admin-access";

export default function DashboardPage() {
  const { activityLog, listings, dashboard, dashboardAvailable, sessionUser, canAccess, markets, marketsAvailable, loading, refresh } =
    useAdminData();
  if (!dashboardAvailable) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h1 className="text-xl font-black">Dashboard</h1>
        <p role={loading ? "status" : "alert"} className="mt-2 text-sm text-slate-600">
          {loading ? "Loading dashboard metrics…" : "Dashboard metrics are unavailable."}
        </p>
        {!loading && <button type="button" onClick={() => void refresh()} className="mt-3 font-bold text-emerald-700 underline">Retry metrics</button>}
      </section>
    );
  }
  const { counts } = dashboard;
  const enabledMarkets = markets.filter((m) => m.isEnabled);
  const stats = [
    {
      label: "Total users",
      value: counts.totalUsers.toLocaleString(),
      change: `${counts.totalSellers} sellers`,
      trend: "up" as const,
      meta: "Registered accounts",
    },
    {
      label: "Published listings",
      value: counts.publishedListings.toLocaleString(),
      change: `${counts.totalListings} total`,
      trend: "up" as const,
      meta: "Marketplace catalog",
    },
    {
      label: "Recorded payments",
      value: counts.recordedPayments.toLocaleString(),
      change: `${counts.failedPayments} failed`,
      trend: counts.failedPayments ? ("down" as const) : ("up" as const),
      meta: "Seller-service billing",
    },
    {
      label: "Enabled markets",
      value: marketsAvailable ? String(enabledMarkets.length) : "—",
      change: marketsAvailable ? (markets.find((m) => m.isDefault)?.countryName || "No default") : "Unavailable",
      trend: "up" as const,
      meta: "Country availability",
    },
  ];
  const attention: {
    label: string;
    count: number;
    href: string;
    tone: string;
    area: AdminArea;
  }[] = [
    {
      label: "Verification requests",
      count: counts.pendingVerifications,
      href: "/verifications",
      tone: "amber",
      area: "verifications",
    },
    {
      label: "Listings under review",
      count: counts.listingsUnderReview,
      href: "/moderation",
      tone: "red",
      area: "moderation",
    },
    {
      label: "Open reports",
      count: counts.openReports,
      href: "/reports",
      tone: "orange",
      area: "reports",
    },
    {
      label: "Failed payments",
      count: counts.failedPayments,
      href: "/payments",
      tone: "red",
      area: "payments",
    },
    {
      label: "Support tickets",
      count: counts.openSupportTickets,
      href: "/support",
      tone: "blue",
      area: "support",
    },
    {
      label: "Reported listings",
      count: counts.reportedListings,
      href: "/listings",
      tone: "amber",
      area: "listings",
    },
  ];
  const visibleAttention = attention.filter((item) => canAccess(item.area));
  const attentionTotal = visibleAttention.reduce(
    (sum, item) => sum + item.count,
    0,
  );
  const activeQueues = visibleAttention.filter((item) => item.count > 0);
  const listingStatus = [
    ["Published", counts.publishedListings, "bg-emerald-500"],
    ["Under review", counts.listingsUnderReview, "bg-blue-500"],
    ["Rejected", counts.rejectedListings, "bg-red-500"],
    ["Reported", counts.reportedListings, "bg-orange-500"],
  ] as const;
  const listingTotal = Math.max(counts.totalListings, 1);
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[.18em] text-emerald-700">
              Marketplace operations
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              Welcome, {sessionUser?.name?.split(" ")[0] || "Admin"}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Manage the marketplace, follow review queues, and keep seller operations moving.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-semibold ${attentionTotal ? "border-amber-200 bg-amber-50 text-amber-900" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>
                <span className={`size-1.5 rounded-full ${attentionTotal ? "bg-amber-500" : "bg-emerald-500"}`} aria-hidden="true" />
                {attentionTotal ? `${attentionTotal.toLocaleString()} items need attention` : "No outstanding items in your queues"}
              </span>
              {marketsAvailable && <span className="text-slate-600">{enabledMarkets.length} enabled market{enabledMarkets.length === 1 ? "" : "s"}</span>}
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {canAccess("moderation") && (
              <SafeLink href="/moderation" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600">
                <Icons.shield size={17} /> Review queue
              </SafeLink>
            )}
            {canAccess("listings") && (
              <SafeLink href="/listings" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-800 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2">
                <Icons.tag size={17} /> Browse listings
              </SafeLink>
            )}
          </div>
        </div>
      </section>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <KpiCard key={stat.label} {...stat} />
        ))}
      </section>
      {visibleAttention.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,.03)]">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-sm font-black text-slate-900">
                Action required
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Queues available to your administrator role
              </p>
            </div>
            <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${attentionTotal ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-800"}`}>
              {attentionTotal} outstanding
            </span>
          </div>
          {activeQueues.length === 0 && (
            <div className="flex items-center gap-3 px-5 py-6 text-sm text-slate-600" role="status">
              <Icons.check size={20} className="text-emerald-700" />
              All queues you can access are clear. New items will appear here when action is needed.
            </div>
          )}
          <div className="grid sm:grid-cols-2 xl:grid-cols-3">
            {activeQueues.map((item, index) => (
              <SafeLink
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 border-slate-100 p-4 transition hover:bg-slate-50 ${index < 3 ? "xl:border-b" : ""} ${index % 3 !== 2 ? "xl:border-r" : ""}`}
              >
                <span
                  className={`grid size-9 place-items-center rounded-lg ${item.tone === "red" ? "bg-red-50 text-red-600" : item.tone === "blue" ? "bg-blue-50 text-blue-600" : item.tone === "orange" ? "bg-orange-50 text-orange-600" : "bg-amber-50 text-amber-600"}`}
                >
                  <Icons.alert size={17} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold text-slate-800">
                    {item.label}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Review queue
                  </span>
                </span>
                <strong className="text-base font-black text-slate-950">
                  {item.count}
                </strong>
                <Icons.chevronRight size={15} className="text-slate-300" />
              </SafeLink>
            ))}
          </div>
        </section>
      )}
      <section className="grid gap-6 xl:grid-cols-[1.65fr_.85fr]">
        {canAccess("activity") ? (
          <DashboardActivityCard />
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-black">Billing snapshot</h2>
            <p className="mt-1 text-xs text-slate-500">
              Counts are safe to aggregate across currencies; monetary totals
              are shown by currency on Payments.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {[
                ["Recorded", counts.recordedPayments],
                ["Failed", counts.failedPayments],
                ["Paid subscriptions", counts.paidSubscriptions],
                ["Enabled markets", enabledMarkets.length],
              ].map(([label, value]) => (
                <div key={String(label)} className="rounded-lg bg-slate-50 p-3">
                  <p className="text-[10px] font-bold uppercase text-slate-400">
                    {label}
                  </p>
                  <strong className="mt-2 block text-sm font-black">
                    {Number(value).toLocaleString()}
                  </strong>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-black text-slate-900">Listing status</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Current marketplace catalog
          </p>
          <div className="mt-6 space-y-5">
            {listingStatus.map(([label, count, color]) => (
              <div key={label}>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="font-semibold text-slate-600">{label}</span>
                  <strong className="text-slate-900">
                    {count.toLocaleString()}
                  </strong>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${color}`}
                    style={{
                      width: `${Math.max(count ? 6 : 0, Math.round((count / listingTotal) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        {canAccess("listings") && (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between px-5 py-4">
              <div>
                <h2 className="text-sm font-black text-slate-900">
                  Recent listings
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Latest loaded catalog items
                </p>
              </div>
              <SafeLink
                href="/listings"
                className="text-xs font-black text-emerald-700"
              >
                View all
              </SafeLink>
            </div>
            <div role="region" aria-label="Recent listings table" tabIndex={0} className="table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Listing</th>
                    <th>Seller</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {listings.slice(0, 5).map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <MarketplaceImage
                            src={item.image}
                            alt={`${item.title} thumbnail`}
                            className="size-10 shrink-0 rounded-lg object-cover"
                            fallbackClassName="size-10 shrink-0 rounded-lg"
                          />
                          <div>
                            <div className="font-bold text-slate-900">
                              {item.title}
                            </div>
                            <div className="mt-0.5 text-[10px] text-slate-400">
                              {item.id} · {item.category}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>{item.seller}</td>
                      <td className="font-semibold text-slate-700">
                        {item.price}
                      </td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                      <td>
                        <SafeLink
                          href={`/listings/${item.id}`}
                          className="text-xs font-bold text-emerald-700"
                        >
                          View
                        </SafeLink>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {canAccess("activity") && (
          <div className="rounded-xl border border-slate-200 bg-white">
            <div className="px-5 py-4">
              <h2 className="text-sm font-black text-slate-900">
                Recent admin activity
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Latest operational actions
              </p>
            </div>
            <div className="px-5 pb-3">
              {activityLog.slice(0, 5).map((item, index) => (
                <div
                  key={item.id}
                  className="relative flex gap-3 pb-5 last:pb-2"
                >
                  <div className="relative z-10 grid size-8 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-500">
                    <Icons.activity size={14} />
                  </div>
                  {index < 4 && (
                    <div className="absolute left-3.75 top-8 h-[calc(100%-22px)] w-px bg-slate-100" />
                  )}
                  <div className="min-w-0 pt-0.5">
                    <p className="text-xs leading-5 text-slate-600">
                      <strong className="text-slate-800">{item.admin}</strong>{" "}
                      {item.action.toLowerCase()}
                    </p>
                    <p className="truncate text-[10px] text-slate-400">
                      {item.target}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      {item.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
