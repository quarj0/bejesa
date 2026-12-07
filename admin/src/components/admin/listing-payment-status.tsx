"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api-client";
import { AdminButton } from "@/components/ui/admin-button";

type Capabilities = {
  enabledMarkets: { code: string; commerceEnabled?: boolean }[];
  commerce?: { enabled: boolean; provider: string };
};

export function ListingPaymentStatus({ marketCode }: { marketCode: string }) {
  const [capabilities, setCapabilities] = useState<Capabilities | null>(null);
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    apiRequest<Capabilities>("/api/v1/market/")
      .then((value) => { if (active) setCapabilities(value); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [revision]);
  const enabled = capabilities?.commerce?.enabled === true && capabilities.commerce.provider === "stripe" &&
    capabilities.enabledMarkets.some((market) => market.code === marketCode && market.commerceEnabled === true);
  const label = failed ? "Status unavailable" : !capabilities ? "Checking status…" : enabled ? "Enabled" : "Disabled";
  return (
    <section aria-label="Stripe listing payments" className="mt-5 rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-black text-slate-900">Listing payments — Stripe Connect</h3>
        <span role="status" className={`rounded-lg px-3 py-1 text-xs font-bold ${enabled ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>{label}</span>
      </div>
      <p className="mt-3 text-xs leading-5 text-slate-600">
        {failed ? "Could not retrieve the current checkout status. Retry or check Settings → Production readiness." : !capabilities ? "Retrieving the current listing checkout status." : enabled
          ? "Stripe listing checkout is enabled for this market. Each seller must still complete Tier 2 identity verification and Stripe onboarding before receiving payments."
          : "Stripe listing checkout is disabled or its required configuration is incomplete. Check Settings → Production readiness for buyer checkout details."}
      </p>
      <p className="mt-2 text-xs leading-5 text-slate-500">Seller plans and promotions use the separate seller billing settings below. Changing those settings does not enable or disable Stripe listing payments.</p>
      <AdminButton className="mt-3" variant="outline" disabled={!capabilities && !failed} onClick={() => { setCapabilities(null); setFailed(false); setRevision((value) => value + 1); }}>Refresh payment status</AdminButton>
    </section>
  );
}
