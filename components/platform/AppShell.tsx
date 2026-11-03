"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import { PlayIcon } from "@/components/PlayIcon";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useDemo } from "@/lib/demo";
import { DEMO_INVESTOR_ID } from "@/lib/demo-ids";
import { useDemoStore, type Role } from "@/lib/demo-store";
import { FeedCard } from "./HomeFeed";
import { useFeed } from "@/lib/feed";
import { useI18n } from "@/lib/i18n";
import { a16zProfile } from "@/lib/sample-data";

/** App navigation. Home (/app) comes first for both roles. */
const NAV: Record<Role, { href: string; key: string; badge?: boolean }[]> = {
  investor: [
    { href: "/app", key: "platform.nav.home" },
    { href: "/app/investor?view=feed", key: "platform.nav.discover" },
    { href: "/app/investor?view=map", key: "platform.nav.map" },
    { href: "/app/investor/inbox", key: "platform.nav.inbox", badge: true },
    { href: "/app/investor/pipeline", key: "platform.nav.pipeline" },
  ],
  startup: [
    { href: "/app", key: "platform.nav.home" },
    { href: "/app/startup/investors", key: "platform.nav.matches" },
    { href: "/app/startup/inbox", key: "platform.nav.inbox", badge: true },
    { href: "/app/startup", key: "platform.nav.profile" },
    { href: "/app/startup/status", key: "platform.nav.status" },
  ],
};

export function RoleSwitcher() {
  const { t } = useI18n();
  const store = useDemoStore();
  const router = useRouter();
  return (
    <div className="relative inline-flex rounded-full border border-line bg-surface p-1 text-sm" role="tablist" aria-label={t("platform.role")} data-demo="role-switcher">
      {(["investor", "startup"] as const).map((r) => (
        <button
          key={r}
          type="button"
          role="tab"
          data-demo={`role-${r}`}
          aria-selected={store.role === r}
          onClick={() => {
            store.setRole(r);
            // Home serves both roles; elsewhere, open the role's main page.
            if (window.location.pathname !== "/app") router.push(r === "investor" ? "/app/investor?view=feed" : "/app/startup/investors");
          }}
          className={`relative z-10 rounded-full px-3.5 py-1.5 font-medium transition-colors ${store.role === r ? "text-paper" : "text-muted hover:text-ink"}`}
        >
          {store.role === r && <motion.span layoutId="role-pill" className="absolute inset-0 -z-10 rounded-full bg-ink" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
          {t(`platform.roles.${r}`)}
        </button>
      ))}
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { t, locale, setLocale } = useI18n();
  const demo = useDemo();
  const store = useDemoStore();
  const pathname = usePathname();

  // The address decides the role, so a shared link to a startup page opens in the Startup view.
  const routeRole: Role | null = pathname.startsWith("/app/startup") ? "startup" : pathname.startsWith("/app/investor") ? "investor" : null;
  useEffect(() => {
    if (routeRole && routeRole !== store.role) store.setRole(routeRole);
  }, [routeRole, store]);

  if (!demo.active) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <Logo className="mx-auto h-10 w-10 text-green" />
        <h1 className="mt-4 text-3xl font-semibold">{t("platform.gateTitle")}</h1>
        <p className="mt-3 text-muted">{t("platform.gateBody")}</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/demo" className="rounded-full bg-ink px-5 py-2.5 font-medium text-paper">{t("nav.viewApp")}</Link>
          <Link href="/apply" className="rounded-full border border-ink/20 px-5 py-2.5 font-medium">{t("common.apply")}</Link>
        </div>
      </div>
    );
  }


  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5">
          <Link href="/" className="flex items-center gap-2" aria-label="Puente">
            <Logo className="h-6 w-6 text-green" />
            <span className="hidden font-serif text-lg font-semibold sm:inline">Puente</span>
          </Link>
          <RoleSwitcher />
          {store.role === "investor" && (
            <label className="hidden items-center gap-1.5 text-xs text-muted md:flex">
              {t("platform.viewingAs")}
              <select value={store.investorId} onChange={(e) => store.setInvestor(e.target.value)} className="rounded-full border border-line bg-surface px-2 py-1 text-xs text-ink" data-demo="persona">
                <option value={DEMO_INVESTOR_ID}>Ladera Ventures ({t("sampleTag").toLowerCase()})</option>
                <option value={a16zProfile.id}>{a16zProfile.name} ({t("platform.demoProfile").toLowerCase()})</option>
              </select>
            </label>
          )}
          <div className="ml-auto flex items-center gap-1">
            <TourButton />
            <NotificationBell />
            <button type="button" onClick={() => setLocale(locale === "en" ? "es" : "en")} className="rounded-md px-2 py-1.5 text-xs font-semibold tracking-wider text-muted hover:text-ink" aria-label={t("nav.language")}>
              {t("nav.languageShort")}
            </button>
            <ThemeToggle />
          </div>
          <Suspense>
            <AppNav role={routeRole ?? store.role} />
          </Suspense>
        </div>
      </header>
      <NewHereCard />
      <AnimatePresence mode="wait">
        <motion.main
          key={routeRole ?? store.role}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="mx-auto max-w-7xl px-4 py-6 md:py-8"
        >
          {children}
        </motion.main>
      </AnimatePresence>
    </div>
  );
}

/** The app's page links. Active state also looks at ?view= (Discover vs Map). */
function AppNav({ role }: { role: Role }) {
  const { t } = useI18n();
  const store = useDemoStore();
  const pathname = usePathname();
  const view = useSearchParams().get("view") ?? "feed";
  const active = (href: string) => {
    const [p, q] = href.split("?");
    if (p === "/app") return pathname === "/app";
    if (q) return pathname === p && q === `view=${view}`;
    if (p === "/app/startup") return pathname === p;
    return pathname.startsWith(p) || (p === "/app/investor" && pathname.startsWith("/app/investor/startups"));
  };
  return (
    <nav className="-mx-1 flex w-full gap-1 overflow-x-auto pb-0.5 md:order-none md:ml-4 md:w-auto" aria-label={t("platform.role")}>
      {NAV[role].map((n) => (
        <Link
          key={n.href}
          href={n.href}
          aria-current={active(n.href) ? "page" : undefined}
          className={`relative flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-colors ${active(n.href) ? "bg-surface font-medium text-ink shadow-sm" : "text-muted hover:text-ink"}`}
        >
          {t(n.key)}
          {n.badge && store.unreadCount > 0 && (
            <span className="rounded-full bg-achiote px-1.5 text-[11px] font-bold text-white" aria-label={t("platform.unread", { n: store.unreadCount })}>
              {store.unreadCount}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}

/** Bell with the latest 5 feed items and an unread count. */
function NotificationBell() {
  const { t } = useI18n();
  const store = useDemoStore();
  const latest = useFeed().slice(0, 5);
  const unread = latest.filter((i) => !store.seenFeed.includes(i.id)).length;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={unread ? t("feed.bellUnread", { n: unread }) : t("feed.bell")}
        aria-expanded={open}
        onClick={() => {
          setOpen((o) => !o);
          store.markFeedSeen(latest.map((i) => i.id));
        }}
        className="relative rounded-full p-2 text-muted hover:text-ink"
      >
        <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <path d="M5 8a5 5 0 0 1 10 0v4l1.5 2.5h-13L5 12zM8 16.5a2 2 0 0 0 4 0" />
        </svg>
        {unread > 0 && <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-achiote px-1 text-[10px] font-bold text-white">{unread}</span>}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full z-50 mt-2 w-[min(24rem,calc(100vw-2rem))] rounded-2xl border border-line bg-paper p-3 shadow-2xl"
          >
            <p className="px-1 pb-2 text-sm font-semibold">{t("feed.latest")}</p>
            <ul className="max-h-[60vh] space-y-2 overflow-y-auto">
              {latest.map((i) => (
                <li key={i.id} onClick={() => setOpen(false)}>
                  <FeedCard item={i} />
                </li>
              ))}
            </ul>
            <Link href="/app" onClick={() => setOpen(false)} className="mt-2 block px-1 text-sm font-medium text-caribe">{t("feed.seeAll")} →</Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** The prominent "Take the tour" button inside the app. */
function TourButton() {
  const { t } = useI18n();
  return (
    <Link
      href="/tour"
      className="mr-1 inline-flex items-center gap-1.5 rounded-full bg-maiz px-3 py-1.5 text-sm font-bold text-[#1b1a17] shadow-sm ring-1 ring-[#1b1a17]/10 transition hover:-translate-y-0.5 sm:px-4"
    >
      <PlayIcon className="h-3.5 w-3.5" />
      <span className="hidden sm:inline">{t("platform.takeTour")}</span>
      <span className="sm:hidden">{t("demo.tour")}</span>
    </Link>
  );
}

const NEW_HERE_KEY = "puente.newHereDismissed";

/** "New here? Take the tour." Shown in the app until dismissed. */
function NewHereCard() {
  const { t } = useI18n();
  const [dismissed, setDismissed] = useState(true);
  useEffect(() => {
    try {
      setDismissed(localStorage.getItem(NEW_HERE_KEY) === "1");
    } catch {
      setDismissed(false);
    }
  }, []);
  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(NEW_HERE_KEY, "1");
    } catch {
      /* ignore */
    }
  };
  if (dismissed) return null;
  return (
    <motion.div
      role="status"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed bottom-4 left-4 z-[60] flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-2xl border border-line bg-surface p-3 pr-2 shadow-xl sm:max-w-sm"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-maiz text-[#1b1a17]" aria-hidden>
        <PlayIcon className="h-4 w-4" />
      </span>
      <p className="text-sm font-medium">{t("platform.newHere")}</p>
      <Link href="/tour" onClick={dismiss} className="shrink-0 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-paper">
        {t("platform.newHereCta")}
      </Link>
      <button type="button" onClick={dismiss} aria-label={t("common.close")} className="shrink-0 rounded-full p-1.5 text-muted hover:text-ink">
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 5l10 10M15 5L5 15" /></svg>
      </button>
    </motion.div>
  );
}
