"use client";

import type { ReactNode } from "react";
import { SafeLink } from "@/components/ui/safe-link";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Icons } from "@/lib/icons";
import { useAdminData } from "@/components/admin/admin-data-provider";

const iconCycle=[Icons.arrowUp,Icons.megaphone,Icons.dashboard];
export default function PromotionsPage(){
  const {payments,promotionProducts,promotionMarketPrices,markets,canAccess}=useAdminData();
  const productById=new Map(promotionProducts.map(p=>[p.id,p]));
  return <div className="space-y-6"><PageHeader title="Promotions" description="Review promotion products and seller promotion purchases. Prices are configured per country." actions={canAccess("markets")?<SafeLink href="/markets" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-bold text-slate-700 hover:bg-slate-50"><Icons.globe size={15}/> Market pricing</SafeLink>:undefined}/>
    <div className="grid gap-4 lg:grid-cols-3">{promotionProducts.map((product,index)=>{const Icon=iconCycle[index%iconCycle.length];const activeMarkets=markets.filter(m=>m.isEnabled&&promotionMarketPrices.some(p=>p.marketCode===m.code&&p.promotionId===product.id&&p.active));return <Promo key={product.id} title={product.name} availability={`${activeMarkets.length}/${markets.filter(m=>m.isEnabled).length} enabled markets`} description={product.description||`Runs for ${product.durationDays} day${product.durationDays===1?"":"s"}.`} icon={<Icon size={20}/>} duration={product.durationDays}/>})}</div>
    <section className="space-y-3" aria-labelledby="promotion-purchases">
      <h2 id="promotion-purchases" className="text-sm font-black">Promotion purchases</h2>
      <DataTable
        rows={payments}
        selectedLabel="promotion purchases"
        searchText={(row) => `${row.reference} ${row.seller} ${row.providerOrderId}`}
        searchPlaceholder="Search reference, seller or provider order…"
        statusOf={(row) => row.status}
        statuses={["Paid", "Pending", "Failed", "Refunded", "Cancelled"]}
        columns={[
          { key: "payment", label: "Payment", cell: (row) => <strong>{row.reference || row.id}</strong> },
          { key: "seller", label: "Seller", cell: (row) => row.seller },
          { key: "listing", label: "Listing", cell: (row) => row.listingId && canAccess("listings")
            ? <SafeLink href={`/listings/${row.listingId}`} className="text-xs font-bold text-emerald-700">View listing</SafeLink>
            : row.listingId || "—" },
          { key: "product", label: "Product", cell: (row) => productById.get(row.promotionId)?.name || "Listing promotion" },
          { key: "amount", label: "Amount", cell: (row) => row.amount },
          { key: "date", label: "Date", cell: (row) => row.date },
          { key: "status", label: "Status", cell: (row) => <StatusBadge status={row.status}/> },
          { key: "action", label: "", cell: (row) => <SafeLink href={`/payments/${row.id}`} className="text-xs font-bold text-emerald-700">View payment</SafeLink> },
        ]}
      />
    </section>
  </div>;
}
function Promo({title,availability,description,icon,duration}:{title:string;availability:string;description:string;icon:ReactNode;duration:number}){return <article className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex items-start justify-between gap-3"><span className="grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700">{icon}</span><strong className="text-xs font-black text-emerald-700">{availability}</strong></div><h2 className="mt-4 text-sm font-black text-slate-900">{title}</h2><p className="mt-1 min-h-10 text-xs leading-5 text-slate-500">{description}</p><p className="mt-4 text-[11px] font-bold text-slate-400">{duration} day{duration===1?"":"s"}</p></article>}
