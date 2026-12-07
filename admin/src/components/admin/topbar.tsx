"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Icons } from "@/lib/icons";
import { Dialog } from "@/components/ui/dialog";
import { SafeLink } from "@/components/ui/safe-link";
import { useAdminData } from "@/components/admin/admin-data-provider";
import { apiRequest } from "@/lib/api-client";
import { adminReturnPath, areaForPath, type AdminArea } from "@/lib/admin-access";

const commands: [string, string, string, AdminArea][] = [
  ["Dashboard", "/dashboard", "Overview", "dashboard"],
  ["Users", "/users", "Marketplace", "users"],
  ["Sellers", "/sellers", "Marketplace", "sellers"],
  ["Listings", "/listings", "Marketplace", "listings"],
  ["Categories", "/categories", "Marketplace", "categories"],
  ["Moderation", "/moderation", "Trust & Safety", "moderation"],
  ["Verifications", "/verifications", "Trust & Safety", "verifications"],
  ["Reports", "/reports", "Trust & Safety", "reports"],
  ["Subscriptions", "/subscriptions", "Revenue", "subscriptions"],
  ["Payments", "/payments", "Revenue", "payments"],
  ["Promotions", "/promotions", "Revenue", "promotions"],
  ["Markets", "/markets", "System", "markets"],
  ["Analytics", "/analytics", "Operations", "analytics"],
  ["Support", "/support", "Operations", "support"],
  ["Activity logs", "/activity", "Operations", "activity"],
  ["Settings", "/settings", "System", "settings"],
];

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const currentArea = commands.find(([, href]) => pathname === href || pathname.startsWith(`${href}/`));
  const {
    sessionUser,
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
    canAccess,
    toast,
  } = useAdminData();
  const [searchOpen, setSearchOpen] = useState(false);
  // Track the route on which notifications were opened so navigation closes
  // the popover without another render-triggering effect.
  const [notificationsOpenPath, setNotificationsOpenPath] = useState<string | null>(null);
  const notificationsOpen = notificationsOpenPath === pathname;
  const notificationsButtonRef = useRef<HTMLButtonElement>(null);
  const notificationsPanelRef = useRef<HTMLDivElement>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const results = useMemo(
    () =>
      commands.filter(
        (item) =>
          canAccess(item[3]) &&
          `${item[0]} ${item[2]}`
            .toLowerCase()
            .includes(query.toLowerCase().trim()),
      ),
    [canAccess, query],
  );
  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        if (document.querySelector("dialog[open]")) return;
        event.preventDefault();
        setNotificationsOpenPath(null);
        setProfileOpen(false);
        setSearchOpen(true);
      }
      if (event.key === "Escape") {
        setSearchOpen(false);
        setNotificationsOpenPath(null);
        setProfileOpen(false);
      }
    };
    document.addEventListener("keydown", onShortcut);
    return () => document.removeEventListener("keydown", onShortcut);
  }, []);

  useEffect(() => {
    if (!notificationsOpen) return;
    const onOutsidePointer = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (notificationsButtonRef.current?.contains(target)) return;
      if (notificationsPanelRef.current?.contains(target)) return;
      setNotificationsOpenPath(null);
    };
    document.addEventListener("pointerdown", onOutsidePointer);
    return () => document.removeEventListener("pointerdown", onOutsidePointer);
  }, [notificationsOpen]);

  const initials = (sessionUser?.name || "Admin")
    .split(/\s+/)
    .slice(0, 2)
    .map((x) => x[0]?.toUpperCase())
    .join("");
  const logout = useCallback(async () => {
    try {
      await apiRequest<void>("/api/v1/auth/logout/", { method: "POST" });
      router.replace("/login");
      router.refresh();
    } catch (e) {
      toast(
        "Sign out failed",
        e instanceof Error ? e.message : undefined,
        "danger",
      );
    }
  }, [router, toast]);
  return (
    <>
      <header className="sticky top-0 z-30 flex h-18.5 items-center justify-between border-b border-slate-200 bg-white/92 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenu}
            aria-label="Open navigation"
            className="grid size-10 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 lg:hidden"
          >
            <Icons.menu size={20} />
          </button>
          <div className="hidden min-w-0 lg:block xl:mr-3" aria-label="Current administration section">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-600">{currentArea?.[2] || "Administration"}</p>
            <p className="truncate text-sm font-bold text-slate-900">{currentArea?.[0] || "Marketlift Admin"}</p>
          </div>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search admin console"
            className="group relative hidden h-10 w-90 items-center rounded-lg border border-slate-200 bg-slate-50/60 pl-9 pr-12 text-left text-sm text-slate-600 transition hover:border-slate-300 hover:bg-white md:flex"
          >
            <Icons.search
              className="absolute left-3 top-1/2 -translate-y-1/2"
              size={17}
            />
            <span>Search console…</span>
            <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-bold">
              Ctrl K
            </kbd>
          </button>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search admin console"
            className="grid size-10 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 md:hidden"
          >
            <Icons.search size={19} />
          </button>
        </div>
        <div className="relative flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            ref={notificationsButtonRef}
            type="button"
            onClick={() => {
              setNotificationsOpenPath((openPath) => openPath === pathname ? null : pathname);
              setProfileOpen(false);
            }}
            aria-expanded={notificationsOpen}
            aria-controls="admin-notifications-panel"
            aria-haspopup="dialog"
            aria-label={
              unreadNotificationCount
                ? `Notifications, ${unreadNotificationCount} unread`
                : "Notifications"
            }
            className="relative grid size-11 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100"
          >
            <Icons.bell size={20} />
            {unreadNotificationCount > 0 && (
              <span className="absolute right-2 top-2 size-2 rounded-full border-2 border-white bg-red-500" />
            )}
          </button>
          <div className="hidden h-7 w-px bg-slate-200 sm:block" />
          <button
            type="button"
            onClick={() => {
              setProfileOpen((v) => !v);
              setNotificationsOpenPath(null);
            }}
            aria-label="Administrator profile"
            aria-expanded={profileOpen}
            className="flex min-w-0 items-center gap-2 rounded-lg p-1.5 text-left hover:bg-slate-50"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-emerald-100 text-xs font-black text-emerald-700">
              {initials || "A"}
            </span>
            <span className="hidden min-w-0 max-w-36 sm:block">
              <span className="block truncate text-xs font-bold text-slate-900">
                {sessionUser?.name || "Administrator"}
              </span>
              <span className="block text-[10px] text-slate-600">
                {(sessionUser?.adminRole || "admin").replace(/_/g, " ")}
              </span>
            </span>
            <Icons.arrowDown
              size={13}
              className="hidden text-slate-600 sm:block"
            />
          </button>
          {notificationsOpen && (
            <div
              id="admin-notifications-panel"
              ref={notificationsPanelRef}
              role="dialog"
              aria-label="Operational notifications"
              className="fixed inset-x-3 top-[calc(4.75rem+env(safe-area-inset-top))] z-40 max-h-[calc(100dvh-6rem)] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-[min(380px,calc(100vw-2rem))]"
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-black">
                    Operational notifications
                  </p>
                  <p className="text-[10px] text-slate-600">
                    {unreadNotificationCount
                      ? `${unreadNotificationCount} unread`
                      : "You're all caught up"}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {unreadNotificationCount > 0 && (
                    <button
                      type="button"
                      onClick={() => void markAllNotificationsRead()}
                      className="min-h-8 text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      Mark all read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setNotificationsOpenPath(null)}
                    aria-label="Close notifications"
                    className="grid size-8 place-items-center rounded-md text-slate-600 hover:bg-slate-100"
                  >
                    <Icons.close size={17} />
                  </button>
                </div>
              </div>
              <div className="max-h-[min(60dvh,420px)] divide-y divide-slate-100 overflow-y-auto overscroll-contain">
                {notifications.length ? (
                  notifications.map((item) => {
                    const destination = adminReturnPath(item.href);
                    const href = canAccess(areaForPath(destination.split(/[?#]/)[0])) ? destination : "/dashboard";
                    return (
                      <SafeLink
                        key={item.id}
                        href={href}
                        onClick={() => {
                          void markNotificationRead(item.id);
                          setNotificationsOpenPath(null);
                        }}
                        className={`flex min-w-0 gap-3 px-4 py-3 hover:bg-slate-50 ${item.read ? "bg-slate-50/40" : ""}`}
                      >
                        <span
                          className={`mt-1.5 size-2 shrink-0 rounded-full ${item.read ? "bg-slate-200" : "bg-emerald-500"}`}
                        />
                        <span className="min-w-0 flex-1 break-words">
                          <span className="block text-xs font-black text-slate-800">
                            {item.title}
                          </span>
                          <span className="mt-0.5 block text-[10px] leading-4 text-slate-600">
                            {item.body}
                          </span>
                          <span className="mt-1 block text-[9px] font-semibold text-slate-600">
                            {item.createdAt}
                          </span>
                        </span>
                      </SafeLink>
                    );
                  })
                ) : (
                  <div className="p-6 text-center text-xs text-slate-600">
                    No operational notifications.
                  </div>
                )}
              </div>
            </div>
          )}
          {profileOpen && (
            <div className="absolute right-0 top-12 w-56 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white p-1.5 shadow-2xl">
              <div className="border-b border-slate-100 px-3 py-2.5">
                <p className="text-xs font-black">
                  {sessionUser?.name || "Administrator"}
                </p>
                <p className="mt-0.5 text-[10px] text-slate-600">
                  {sessionUser?.email || ""}
                </p>
              </div>
              {canAccess("settings") && (
                <SafeLink
                  href="/settings"
                  onClick={() => setProfileOpen(false)}
                  className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  <Icons.settings size={15} /> Settings
                </SafeLink>
              )}
              {canAccess("activity") && (
                <SafeLink
                  href="/activity"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  <Icons.activity size={15} /> Activity log
                </SafeLink>
              )}
              <button
                type="button"
                onClick={() => void logout()}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
              >
                <Icons.logout size={15} /> Sign out
              </button>
            </div>
          )}
        </div>
      </header>
      <Dialog
        open={searchOpen}
        onClose={() => {
          setSearchOpen(false);
          setQuery("");
        }}
        title="Search Marketlift admin"
        description="Jump directly to any area you can access."
        size="lg"
      >
        <div className="relative">
          <Icons.search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600"
            size={18}
          />
          <input
            data-dialog-autofocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
            placeholder="Search dashboard, users, reports…"
          />
        </div>
        <div className="mt-4 max-h-80 overflow-y-auto rounded-xl border border-slate-100">
          {results.length ? (
            results.map(([label, href, group]) => (
              <SafeLink
                key={href}
                href={href}
                onClick={() => {
                  setSearchOpen(false);
                  setQuery("");
                }}
                className="flex items-center justify-between border-b border-slate-100 px-4 py-3 last:border-0 hover:bg-slate-50"
              >
                <div>
                  <p className="text-sm font-bold text-slate-800">{label}</p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-wide text-slate-600">
                    {group}
                  </p>
                </div>
                <Icons.chevronRight size={16} />
              </SafeLink>
            ))
          ) : (
            <div className="p-8 text-center text-sm text-slate-600">
              No matching admin destination.
            </div>
          )}
        </div>
      </Dialog>
    </>
  );
}
