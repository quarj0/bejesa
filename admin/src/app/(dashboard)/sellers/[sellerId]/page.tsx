"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { RecordLoadError } from "@/components/admin/record-load-error";
import { SafeLink } from "@/components/ui/safe-link";
import { StatusBadge } from "@/components/ui/status-badge";
import { LiveStatusBadge } from "@/components/ui/live-status-badge";
import { EntityActions } from "@/components/admin/entity-actions";
import { MarketplaceImage } from "@/components/admin/marketplace-image";
import { PublicSellerLink } from "@/components/admin/public-marketplace-link";
import { useAdminData } from "@/components/admin/admin-data-provider";
import { graphqlRequest } from "@/lib/api-client";
import { Icons } from "@/lib/icons";

type Seller = {
  id: string;
  name: string;
  email: string;
  ownerName: string;
  location: { state: string; stateCode: string; city: string; district: string | null } | null;
  sellerType: string;
  countryCode: string;
  verified: boolean;
  suspended: boolean;
  activatedAt: string;
  suspendedAt: string | null;
  suspensionReason: string | null;
  listingCount: number;
};
type SellerListing = {
  id: string;
  title: string;
  price: number | null;
  images: string[];
  status: string;
  sellerDeletedAt: string | null;
  seller: { id: string };
};
const SELLER_QUERY = `query AdminSellerDetail($id:ID!) {
  adminSeller(id:$id){id name email ownerName location{state stateCode city district} sellerType countryCode verified suspended activatedAt suspendedAt suspensionReason listingCount}
}`;
const SELLER_LISTINGS = `query AdminSellerListings($search:String!) {
  adminListings(search:$search, limit:50){id title price images status sellerDeletedAt seller{id}}
}`;
const fmt = (value?: string | null) =>
  value
    ? new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(value))
    : "—";
const location = (value: Seller["location"]) =>
  [value?.district, value?.city, value?.stateCode || value?.state].filter(Boolean).join(", ") || "—";

export default function SellerPage() {
  const { sellerId } = useParams<{ sellerId: string }>();
  const { toast, sellers, markets } = useAdminData();
  const [seller, setSeller] = useState<Seller | null>(null);
  const [sellerListings, setSellerListings] = useState<SellerListing[]>([]);
  const [listingsFailed, setListingsFailed] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    setLoading(true);
    setLoadFailed(false);
    setListingsFailed(false);
    try {
      const { adminSeller } = await graphqlRequest<{ adminSeller: Seller | null }>(SELLER_QUERY, { id: sellerId });
      setSeller(adminSeller);
      setSellerListings([]);
      if (adminSeller?.email) {
        try {
          const result = await graphqlRequest<{ adminListings: SellerListing[] }>(SELLER_LISTINGS, { search: adminSeller.email });
          setSellerListings(result.adminListings.filter((listing) => listing.seller.id === adminSeller.id).slice(0, 10));
        } catch {
          setListingsFailed(true);
        }
      }
    } catch (error) {
      setLoadFailed(true);
      toast("Seller unavailable", error instanceof Error ? error.message : undefined, "danger");
    } finally {
      setLoading(false);
    }
  }, [sellerId, toast]);
  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [load]);
  if (loading)
    return (
      <div className="rounded-xl border bg-white p-5 text-sm text-slate-500">
        Loading seller…
      </div>
    );
  if (loadFailed) return <RecordLoadError record="this seller" onRetry={() => void load()}/>;
  if (!seller)
    return (
      <div className="rounded-xl border bg-white p-5 text-center">
        <h1 className="text-lg font-black">Seller unavailable</h1>
        <SafeLink
          href="/sellers"
          className="mt-4 inline-flex text-sm font-bold text-emerald-700"
        >
          Back to sellers
        </SafeLink>
      </div>
    );
  const sellerMarket = markets.find((m) => m.code === seller.countryCode);
  const status = seller.suspended
    ? "Suspended"
    : seller.verified
      ? "Verified"
      : "Active";
  const plan = sellers.find((item) => item.id === seller.id)?.plan;
  return (
    <div className="space-y-6">
      <SafeLink href="/sellers" className="text-xs font-bold text-slate-500">
        ← Back to sellers
      </SafeLink>
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <MarketplaceImage
            src=""
            alt={`${seller.name} profile image`}
            className="size-12 shrink-0 rounded-full border object-cover"
            fallbackClassName="size-12 shrink-0 rounded-full border"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black">{seller.name}</h1>
              <LiveStatusBadge kind="seller" id={seller.id} status={status} />
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {seller.email} · {seller.id} · {location(seller.location)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <PublicSellerLink sellerId={seller.id} sellerName={seller.name} />
          <EntityActions
            kind="seller"
            id={seller.id}
            name={seller.name}
            status={status}
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {[
          ["Current plan", plan || "—"],
          ["Listings", String(seller.listingCount)],
          ["Market", sellerMarket?.countryName || seller.countryCode],
          ["Seller type", seller.sellerType.replace(/_/g, " ")],
          ["Status", status],
        ].map(([label, value]) => (
          <div
            className="rounded-xl border border-slate-200 bg-white p-4"
            key={label}
          >
            <p className="text-xs text-slate-500">{label}</p>
            <strong className="mt-2 block text-xl font-black capitalize">
              {value}
            </strong>
          </div>
        ))}
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,.6fr)]">
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="px-5 py-4">
            <h2 className="text-sm font-black">Recent seller listings</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Review recent listings or search the full listing directory.
            </p>
            <SafeLink href={`/listings?q=${encodeURIComponent(seller.email)}`} className="mt-2 inline-block text-xs font-bold text-emerald-700 underline">Search listings by seller email</SafeLink>
          </div>
          <div role="region" aria-label="Seller listings table" tabIndex={0} className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Listing</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {sellerListings.map((listing) => (
                  <tr key={listing.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <MarketplaceImage
                          src={listing.images[0]}
                          alt=""
                          className="size-10 rounded-lg object-cover"
                          fallbackClassName="size-10 rounded-lg"
                        />
                        <div>
                          <div className="font-bold">{listing.title}</div>
                          <div className="text-[10px] text-slate-400">
                            {listing.id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{listing.price == null ? "Contact seller" : sellerMarket
                      ? new Intl.NumberFormat(sellerMarket.locale, { style: "currency", currency: sellerMarket.currency }).format(listing.price)
                      : listing.price.toLocaleString()}</td>
                    <td>
                      <StatusBadge status={listing.sellerDeletedAt ? "Deleted" : listing.status === "published" ? "Active" : listing.status.replace(/_/g, " ")} />
                    </td>
                    <td>
                      <SafeLink
                        aria-label={`View ${listing.title}`}
                        href={`/listings/${listing.id}`}
                        className="text-emerald-700"
                      >
                        <Icons.chevronRight size={16} />
                      </SafeLink>
                    </td>
                  </tr>
                ))}
                {sellerListings.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 text-center text-sm text-slate-500"
                    >
                      {listingsFailed ? (
                        <>Recent listings could not be loaded. <button type="button" className="font-bold text-emerald-700 underline" onClick={() => void load()}>Retry</button></>
                      ) : "No recent listings matched this seller."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
        <aside className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-black">Seller details</h2>
            <div className="mt-4 space-y-4 text-xs">
              <Row label="Account" value={seller.ownerName || seller.email} />
              <Row label="Activated" value={fmt(seller.activatedAt)} />
              <Row label="Location" value={location(seller.location)} />
              <Row
                label="Verification"
                value={seller.verified ? "Verified" : "Not verified"}
              />
              <Row label="Seller ID" value={seller.id} />
              {seller.suspendedAt && (
                <Row label="Suspended" value={fmt(seller.suspendedAt)} />
              )}
            </div>
            {seller.suspensionReason && (
              <div className="mt-4 rounded-lg bg-red-50 p-3 text-xs leading-5 text-red-800">
                {seller.suspensionReason}
              </div>
            )}
          </section>
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-sm font-black">
              <Icons.shield size={17} className="text-emerald-600" />
              Trust & safety
            </div>
            <p className="mt-3 text-xs leading-5 text-slate-500">
              Review reports and enforcement history before changing seller
              access.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-slate-500">{label}</span>
      <strong className="max-w-[65%] wrap-break-word text-right text-slate-800">
        {value}
      </strong>
    </div>
  );
}
