"use client";

import { useEffect, useState, type FormEvent } from "react";

import { graphqlRequest } from "@/lib/api-client";
import { useAdminData } from "@/components/admin/admin-data-provider";

type Campaign = {
  id: string;
  subject: string;
  body: string;
  status: "draft" | "queued" | "dispatching" | "dispatched" | "cancelled";
  createdAt: string;
  queuedAt: string | null;
  dispatchedAt: string | null;
  queuedRecipientCount: number;
  acceptedEmailCount: number;
};

const CAMPAIGN_FIELDS = `
  id subject body status createdAt queuedAt dispatchedAt
  queuedRecipientCount acceptedEmailCount
`;
const CAMPAIGNS_QUERY = `
  query AdminMarketingCampaigns {
    adminMarketingAudienceCount
    adminMarketingCampaigns(limit: 30) { ${CAMPAIGN_FIELDS} }
  }
`;

const statuses: Record<Campaign["status"], string> = {
  draft: "Draft",
  queued: "Awaiting dispatch",
  dispatching: "Queuing emails",
  dispatched: "Queued for delivery",
  cancelled: "Cancelled",
};

export function MarketingCampaigns() {
  const { toast } = useAdminData();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [optedInCount, setOptedInCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    const result = await graphqlRequest<{
      adminMarketingAudienceCount: number;
      adminMarketingCampaigns: Campaign[];
    }>(CAMPAIGNS_QUERY);
    setCampaigns(result.adminMarketingCampaigns);
    setOptedInCount(result.adminMarketingAudienceCount);
    setLoading(false);
  }

  useEffect(() => {
    let cancelled = false;
    void graphqlRequest<{
      adminMarketingAudienceCount: number;
      adminMarketingCampaigns: Campaign[];
    }>(CAMPAIGNS_QUERY).then((result) => {
      if (cancelled) return;
      setCampaigns(result.adminMarketingCampaigns);
      setOptedInCount(result.adminMarketingAudienceCount);
      setLoading(false);
    }).catch(() => {
      if (!cancelled) {
        setError("Campaign information could not be loaded.");
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, []);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy("new");
    try {
      await graphqlRequest(
        `mutation CreateMarketingCampaign($subject:String!,$body:String!) {
          createMarketingCampaign(subject:$subject,body:$body){id}
        }`,
        { subject: subject.trim(), body: body.trim() },
      );
      setSubject("");
      setBody("");
      await refresh();
      toast("Campaign saved", "Draft created. Nothing was sent.", "success");
    } catch {
      setError("Could not save the campaign. Check the subject and message and try again.");
    } finally {
      setBusy(null);
    }
  }

  async function send(campaign: Campaign) {
    if (confirmId !== campaign.id) {
      setConfirmId(campaign.id);
      return;
    }
    setError(null);
    setBusy(campaign.id);
    try {
      await graphqlRequest(
        `mutation QueueMarketingCampaign($id:ID!){
          queueMarketingCampaign(campaignId:$id){id status}
        }`,
        { id: campaign.id },
      );
      await refresh();
      setConfirmId(null);
      toast("Campaign queued", "Emails will be sent to eligible opted-in accounts.", "success");
    } catch {
      setError("The campaign could not be queued. Check email configuration and retry.");
    } finally {
      setBusy(null);
    }
  }

  async function cancel(campaign: Campaign) {
    setBusy(campaign.id);
    setError(null);
    try {
      await graphqlRequest(
        `mutation CancelMarketingCampaign($id:ID!){
          cancelMarketingCampaign(campaignId:$id){id status}
        }`,
        { id: campaign.id },
      );
      await refresh();
      toast("Campaign cancelled", "No further emails will be queued.", "info");
    } catch {
      setError("The campaign could not be cancelled; it may already be dispatching.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <section aria-labelledby="marketing-campaigns-title" className="rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-100 px-4 py-4 sm:px-5">
        <h2 id="marketing-campaigns-title" className="text-sm font-bold text-slate-900">
          Marketing email campaigns
        </h2>
        <p className="mt-1 text-xs leading-5 text-slate-600">
          Only customers who explicitly enabled marketing emails and verified their email address are eligible.
          Drafts are never sent automatically. Every message includes an unsubscribe link.
        </p>
        <p className="mt-2 text-xs font-medium text-slate-700" aria-live="polite">
          {loading ? "Loading audience…" : `${optedInCount.toLocaleString()} eligible opted-in customers`}
        </p>
      </div>
      <form className="space-y-4 p-4 sm:p-5" onSubmit={(event) => void create(event)}>
        <label className="block text-sm font-semibold text-slate-800">
          Email subject
          <input
            type="text"
            required
            minLength={5}
            maxLength={160}
            value={subject}
            disabled={busy !== null}
            onChange={(event) => setSubject(event.target.value)}
            className="mt-1 block h-11 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            placeholder="An update from Marketlift"
          />
        </label>
        <label className="block text-sm font-semibold text-slate-800">
          Message (plain text)
          <textarea
            required
            minLength={10}
            maxLength={4000}
            rows={5}
            value={body}
            disabled={busy !== null}
            onChange={(event) => setBody(event.target.value)}
            className="mt-1 block w-full resize-y rounded-lg border border-slate-300 p-3 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            placeholder="Write a clear announcement for opted-in customers…"
          />
        </label>
        <button
          type="submit"
          disabled={busy !== null || subject.trim().length < 5 || body.trim().length < 10}
          className="min-h-11 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy === "new" ? "Saving draft…" : "Save campaign draft"}
        </button>
      </form>
      <div className="border-t border-slate-100 px-4 py-4 sm:px-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-slate-900">Recent campaigns</h3>
          <button type="button" onClick={() => void refresh().catch(() => setError("Could not refresh campaigns."))}
            className="text-xs font-semibold text-emerald-800 underline" disabled={busy !== null}>
            Refresh status
          </button>
        </div>
        {error && <p role="alert" className="mb-3 text-sm text-red-700">{error}</p>}
        {!loading && campaigns.length === 0 && (
          <p className="text-sm text-slate-600">No campaigns have been created.</p>
        )}
        <div className="space-y-3">
          {campaigns.map((campaign) => (
            <article key={campaign.id} className="min-w-0 space-y-2 rounded-lg border border-slate-200 p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <h4 className="break-words text-sm font-semibold text-slate-900">{campaign.subject}</h4>
                  <p className="mt-1 text-xs text-slate-600">{statuses[campaign.status]}</p>
                </div>
                <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                  {campaign.acceptedEmailCount} accepted / {campaign.queuedRecipientCount} queued
                </span>
              </div>
              <p className="line-clamp-3 whitespace-pre-wrap break-words text-xs leading-5 text-slate-600">
                {campaign.body}
              </p>
              {campaign.status === "draft" && (
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button type="button" onClick={() => void send(campaign)}
                    disabled={busy !== null || optedInCount === 0}
                    className="min-h-10 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">
                    {confirmId === campaign.id ? `Confirm send to ${optedInCount} opted-in customers` : "Review & send"}
                  </button>
                  {confirmId === campaign.id && (
                    <button type="button" onClick={() => setConfirmId(null)}
                      className="min-h-10 px-2 text-xs font-semibold text-slate-700 underline">
                      Keep as draft
                    </button>
                  )}
                  <button type="button" onClick={() => void cancel(campaign)}
                    disabled={busy !== null}
                    className="min-h-10 px-2 text-xs font-semibold text-red-700 underline">
                    Cancel draft
                  </button>
                </div>
              )}
              {(campaign.status === "queued" || campaign.status === "dispatching") && (
                <button type="button" onClick={() => void cancel(campaign)}
                  disabled={busy !== null}
                  className="text-xs font-semibold text-red-700 underline">
                  Stop remaining emails
                </button>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
