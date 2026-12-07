export function KpiCard({
  label,
  value,
  change,
  meta,
}: {
  label: string;
  value: string;
  change?: string;
  trend?: "up" | "down";
  meta?: string;
}) {
  return (
    <div className="group min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,.025)] transition-colors hover:border-slate-300">
      <p className="text-xs font-semibold tracking-wide text-slate-500">{label}</p>
      <div className="mt-2 flex flex-wrap items-baseline gap-3">
        <strong className="text-2xl font-extrabold tabular-nums tracking-tight text-slate-950">
          {value}
        </strong>
        {change && (
          <span className="text-xs font-semibold text-slate-600">{change}</span>
        )}
      </div>
      {meta && <p className="mt-2 text-xs text-slate-500">{meta}</p>}
    </div>
  );
}
