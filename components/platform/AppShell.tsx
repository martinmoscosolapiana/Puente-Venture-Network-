"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useDemo } from "@/lib/demo";
import { DEMO_INVESTOR_ID } from "@/lib/demo-ids";
import { useDemoStore, type Role } from "@/lib/demo-store";
import { useI18n } from "@/lib/i18n";
import { a16zProfile } from "@/lib/sample-data";

const NAV: Record<Role, { href: string; key: string; badge?: boolean }[]> = {
  investor: [
    { href: "/app/investor", key: "platform.nav.discover" },
    { href: "/app/investor/inbox", key: "platform.nav.inbox", badge: true },
    { href: "/app/investor/pipeline", key: "platform.nav.pipeline" },
  ],
  startup: [
    { href: "/app/startup", key: "platform.nav.profile" },
    { href: "/app/startup/investors", key: "platform.nav.investors" },
    { href: "/app/startup/inbox", key: "platform.nav.inbox", badge: true },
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
            router.push(r === "investor" ? "/app/investor" : "/app/startup");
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

  const nav = NAV[routeRole ?? store.role];
  const active = (href: string) => (href === "/app/investor" || href === "/app/startup" ? pathname === href || (href === "/app/investor" && pathname.startsWith("/app/investor/startups")) : pathname.startsWith(href));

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
            <button type="button" onClick={() => setLocale(locale === "en" ? "es" : "en")} className="rounded-md px-2 py-1.5 text-xs font-semibold tracking-wider text-muted hover:text-ink" aria-label={t("nav.language")}>
              {t("nav.languageShort")}
            </button>
            <ThemeToggle />
          </div>
          <nav className="-mx-1 flex w-full gap-1 overflow-x-auto pb-0.5 md:order-none md:ml-4 md:w-auto" aria-label={t("platform.role")}>
            {nav.map((n) => (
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
        </div>
      </header>
      <AnimatePresence mode="wait">
        <motion.main
          key={routeRole ?? store.role}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="mx-auto max-w-7xl px-4 py-6 md:py-8"
        >
          {children}
        </motion.main>
      </AnimatePresence>
    </div>
  );
}
