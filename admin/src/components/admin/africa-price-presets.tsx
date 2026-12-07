"use client";

import { useState } from "react";
import { ActionDialog } from "@/components/ui/action-dialog";
import { AdminButton } from "@/components/ui/admin-button";
import { useAdminData } from "@/components/admin/admin-data-provider";
import { graphqlRequest } from "@/lib/api-client";
import type { AdminMarketRecord } from "@/types/admin";

type Proposal = {
  marketCode: string;
  currency: string;
  plans: { planId: string; monthlyPrice: number; yearlyPrice: number }[];
  promotions: { promotionId: string; price: number }[];
};
type Applied = {
  marketCode: string;
  created: number;
  updated: number;
  preserved: number;
  pricingReady: boolean;
  pricingIssues: string[];
};

const proposedPrice = (amount: number, market: AdminMarketRecord) =>
  new Intl.NumberFormat(market.locale || "en", {
    style: "currency",
    currency: market.currency,
    maximumFractionDigits: market.currency === "XOF" ? 0 : 2,
  }).format(amount);

export function AfricaPricePresets({
  market,
  canPrice,
}: {
  market: AdminMarketRecord;
  canPrice: boolean;
}) {
  const { refresh, toast, sellerPlanMarketPrices, promotionMarketPrices } =
    useAdminData();
  const [preview, setPreview] = useState<Proposal | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const selected = preview?.marketCode === market.code ? preview : null;

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await graphqlRequest<{
        adminAfricaMarketPricePreset: Proposal;
      }>(
        `query PreviewAfricanMarketPricePreset($marketCode:String!){
          adminAfricaMarketPricePreset(marketCode:$marketCode){
            marketCode currency
            plans { planId monthlyPrice yearlyPrice }
            promotions { promotionId price }
          }
        }`,
        { marketCode: market.code },
      );
      setPreview(data.adminAfricaMarketPricePreset);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load introductory prices.");
    } finally {
      setLoading(false);
    }
  }

  async function apply(overwrite: boolean, reason = "") {
    setError("");
    try {
      const data = await graphqlRequest<{
        applyAfricaMarketPricePreset: Applied;
      }>(
        `mutation ApplyAfricaMarketPricePreset($marketCode:String!,$overwrite:Boolean!,$reason:String!){
          applyAfricaMarketPricePreset(marketCode:$marketCode,overwrite:$overwrite,reason:$reason){
            marketCode created updated preserved pricingReady pricingIssues
          }
        }`,
        { marketCode: market.code, overwrite, reason },
      );
      const applied = data.applyAfricaMarketPricePreset;
      await refresh();
      toast(
        "Introductory prices saved",
        `${applied.marketCode}: ${applied.created} new, ${applied.updated} updated, ${applied.preserved} preserved.`,
      );
      if (!applied.pricingReady) {
        setError(`Some catalog prices still need attention: ${applied.pricingIssues.join("; ")}`);
      }
    } catch (e) {
      const message = e instanceof Error ? e.message : "Could not apply price presets.";
      setError(message);
      toast("Introductory prices not applied", message, "danger");
      throw e;
    }
  }

  const existingPlans = sellerPlanMarketPrices.filter((row) => row.marketCode === market.code).length;
  const existingPromotions = promotionMarketPrices.filter((row) => row.marketCode === market.code).length;
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-sm font-black text-slate-900">Introductory African-market prices</h2>
          <p className="mt-2 max-w-2xl text-xs leading-5 text-slate-600">
            Reviewed starting prices in {market.currency} for the existing Free, Basic,
            Pro and Business plans and four promotion types. This does not change
            plan benefits, activate the country, or enable payments. Development/staging only.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Currently configured: {existingPlans} plan prices and {existingPromotions} promotion prices.
          </p>
        </div>
        <AdminButton variant="outline" disabled={loading} onClick={() => void load()}>
          {loading ? "Loading…" : "Review suggested prices"}
        </AdminButton>
      </div>
      {error && <p role="alert" className="mt-3 text-xs font-medium text-red-700">{error}</p>}
      {selected && (
        <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-black text-slate-800">Seller plans</p>
              <ul className="mt-2 space-y-2 text-xs">
                {selected.plans.map((row) => (
                  <li className="flex justify-between gap-3" key={row.planId}>
                    <span className="capitalize">{row.planId}</span>
                    <span className="text-right tabular-nums">
                      {proposedPrice(row.monthlyPrice, market)}/mo · {proposedPrice(row.yearlyPrice, market)}/yr
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-black text-slate-800">Listing promotions</p>
              <ul className="mt-2 space-y-2 text-xs">
                {selected.promotions.map((row) => (
                  <li className="flex justify-between gap-3" key={row.promotionId}>
                    <span className="capitalize">{row.promotionId.replace(/_/g, " ")}</span>
                    <span className="tabular-nums">{proposedPrice(row.price, market)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {canPrice && (
            <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-4">
              <ActionDialog
                trigger={<AdminButton>Fill missing prices</AdminButton>}
                title={`Apply introductory prices to ${market.countryName}?`}
                description="Only missing price rows are created; all existing numeric prices and active/inactive settings are preserved. This does not activate the market and is blocked in production."
                confirmLabel="Fill missing prices"
                onConfirm={async () => apply(false)}
              />
              <ActionDialog
                trigger={<AdminButton variant="outline">Replace existing amounts</AdminButton>}
                title={`Overwrite ${market.countryName}'s numeric prices?`}
                description="This replaces existing plan and promotion prices with the introductory values. Active/inactive settings and country activation remain unchanged. Use only if you intend to reset prices already customized by an admin."
                confirmLabel="Replace amounts"
                requireReason
                reasonHelp="Confirm why you want to replace previously entered amounts. This confirmation does not alter activation settings."
                onConfirm={async (reason) => apply(true, reason)}
              />
            </div>
          )}
          <p className="text-xs text-slate-500">
            Introductory prices are proposals, not confirmed market rates. Only enable a country
            after payment-provider and verification readiness checks are complete.
          </p>
        </div>
      )}
    </section>
  );
}
