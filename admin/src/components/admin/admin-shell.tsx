"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { Icons } from "@/lib/icons";
import { useAdminData } from "@/components/admin/admin-data-provider";
import { areaForPath } from "@/lib/admin-access";
import { apiRequest } from "@/lib/api-client";

export function AdminShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const pathname = usePathname();
  const navigationDialog = useRef<HTMLDialogElement>(null);
  const closeNavigation = useRef<HTMLButtonElement>(null);
  const { sessionUser, loading, error, refresh, canAccess } = useAdminData();
  const area = areaForPath(pathname);
  const hasAdminAccess = Boolean(sessionUser && canAccess("dashboard"));

  useEffect(() => {
    const dialog = navigationDialog.current;
    if (!open || !dialog) return;
    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const desktop = window.matchMedia("(min-width: 64rem)");
    dialog.showModal();
    closeNavigation.current?.focus();
    document.body.style.overflow = "hidden";
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [open, hasAdminAccess]);

  useEffect(() => {
    if (!hasAdminAccess) return;
    let cancelled = false;

    const checkMaintenance = async () => {
      try {
        const result = await apiRequest<{ maintenance: boolean }>(
          "/api/v1/health/maintenance/",
        );
        if (!cancelled) setMaintenanceMode(Boolean(result.maintenance));
      } catch {
        // The admin console should remain usable even if the public status
        // probe is temporarily unavailable.
      }
    };

    void checkMaintenance();
    const interval = window.setInterval(checkMaintenance, 30_000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [hasAdminAccess]);

  if (!sessionUser) {
    return (
      <main id="admin-main-content" tabIndex={-1} className="mx-auto max-w-lg p-6">
        {error ? (
          <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
            <h1 className="font-bold">Could not verify your administrator session</h1>
            <p className="mt-2">{error}</p>
            <button type="button" onClick={() => void refresh()} className="mt-3 rounded-md border border-amber-300 bg-white px-3 py-2 font-bold">Retry</button>
          </div>
        ) : <p role="status">{loading ? "Loading administration session…" : "Redirecting to sign in…"}</p>}
      </main>
    );
  }
  const denied = !canAccess(area);
  return (
    <div className="min-h-dvh bg-[#f6f8f7] text-slate-900">
      <div className="fixed inset-y-0 left-0 z-50 hidden lg:block">
        <Sidebar />
      </div>
      <dialog
        ref={navigationDialog}
        aria-label="Administration navigation"
        onCancel={(event) => { event.preventDefault(); setOpen(false); }}
        onClick={(event) => { if (event.target === event.currentTarget) setOpen(false); }}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-slate-950/50 lg:hidden"
      >
        {open && (
          <div className="relative h-full w-fit shadow-2xl">
            <Sidebar onNavigate={() => setOpen(false)} />
            <button
              type="button"
              aria-label="Close navigation"
              className="absolute -right-11.5 top-3 grid size-10 place-items-center rounded-full bg-white text-slate-700 shadow"
              onClick={() => setOpen(false)}
              ref={closeNavigation}
            >
              <Icons.close size={19} />
            </button>
          </div>
        )}
      </dialog>
      <div className="lg:pl-68">
        <Topbar onMenu={() => setOpen(true)} />
        <main
          id="admin-main-content"
          tabIndex={-1}
          className="admin-content mx-auto w-full min-w-0 max-w-[1540px] p-4 pb-10 outline-none sm:p-5 lg:p-6"
        >
          {maintenanceMode && (
            <div
              role="status"
              aria-live="polite"
              className="mb-4 flex flex-col gap-2 border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <strong className="font-bold">Marketplace maintenance mode is active.</strong>
                <p className="mt-0.5 text-xs leading-5 text-amber-800">
                  Visitors are seeing a temporary maintenance message. The admin console remains available.
                </p>
              </div>
              {canAccess("settings") && <Link
                href="/settings"
                className="shrink-0 text-xs font-semibold text-amber-900 underline underline-offset-2 hover:text-amber-700"
              >
                Review service settings
              </Link>}
            </div>
          )}
          {error && (
            <div
              role="alert"
              aria-live="polite"
              className="mb-5 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <strong className="font-bold">
                  Some administration data could not be loaded.
                </strong>
                <p className="mt-0.5 text-xs leading-5 text-amber-800">
                  {error}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void refresh()}
                className="shrink-0 rounded-md border border-amber-300 bg-white px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
              >
                Retry
              </button>
            </div>
          )}
          {denied ? (
            <section className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-700">
              <h1 className="font-bold">Access unavailable</h1>
              <p className="mt-2">Your administrator role does not have access to this area.</p>
              {hasAdminAccess && <Link href="/dashboard" className="mt-3 inline-block font-bold text-emerald-700 underline">Back to dashboard</Link>}
            </section>
          ) : <div key={pathname}>{children}</div>}
        </main>
      </div>
    </div>
  );
}
