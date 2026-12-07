import { AdminButton } from "@/components/ui/admin-button";

export function RecordLoadError({ record, onRetry }: { record: string; onRetry: () => void }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <h1 className="text-lg font-black">Could not load {record}</h1>
      <p className="mt-2 text-sm text-slate-600">Try again to check whether the record is available.</p>
      <AdminButton variant="outline" className="mt-4" onClick={onRetry}>Retry</AdminButton>
    </section>
  );
}
