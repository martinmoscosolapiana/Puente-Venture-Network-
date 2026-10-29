"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useDemo } from "@/lib/demo";
import { useI18n } from "@/lib/i18n";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const NAV = [
  { href: "/map", key: "nav.map" },
  { href: "/apply", key: "nav.apply" },
  { href: "/events", key: "nav.events" },
  { href: "/impact", key: "nav.impact" },
  { href: "/about", key: "nav.about" },
];

/** Shown only to logged-in members. */
const MEMBER_NAV = [{ href: "/members/startups", key: "nav.members" }];

interface HeaderProps {
  /** Overrides the demo session. The tour uses this to show the logged-in state without logging in. */
  demoActive?: boolean;
  /** Called instead of the normal demo login (the tour). */
  onTryDemo?: () => void;
}

export function Header({ demoActive, onTryDemo }: HeaderProps) {
  const { t, locale, setLocale } = useI18n();
  const demo = useDemo();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = demoActive ?? demo.active;

  const tryDemo = async () => {
    setOpen(false);
    if (onTryDemo) return onTryDemo();
    await demo.start("founder");
    router.push("/app");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/75">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 text-ink" onClick={() => setOpen(false)}>
          <Logo className="h-6 w-6 text-green" />
          <span className="font-serif text-lg font-semibold tracking-tight">Puente</span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 md:flex" aria-label="Main">
          {[...(active ? MEMBER_NAV : []), ...NAV].map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`rounded-md px-2.5 py-1.5 text-sm transition-colors hover:text-ink ${
                pathname === n.href || (n.href.startsWith("/members") && pathname.startsWith("/members")) ? "text-ink" : "text-muted"
              }`}
            >
              {t(n.key)}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLocale(locale === "en" ? "es" : "en")}
            className="rounded-md px-2 py-1.5 text-xs font-semibold tracking-wider text-muted transition-colors hover:text-ink"
            aria-label={t("nav.language")}
          >
            {t("nav.languageShort")}
          </button>
          <ThemeToggle />
          {active ? (
            <div className="hidden items-center gap-1 sm:flex">
              <Link
                href="/app"
                className="rounded-full bg-green px-3.5 py-1.5 text-sm font-medium text-paper transition-opacity hover:opacity-90"
              >
                {t("nav.openDemo")}
              </Link>
              {!onTryDemo && (
                <button
                  type="button"
                  onClick={() => {
                    demo.end();
                    router.push("/");
                  }}
                  className="rounded-md px-2 py-1.5 text-sm text-muted hover:text-ink"
                >
                  {t("nav.exitDemo")}
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={tryDemo}
              data-tour="try-demo"
              className="hidden rounded-full bg-ink px-3.5 py-1.5 text-sm font-medium text-paper transition-opacity hover:opacity-90 sm:block"
            >
              {t("nav.tryDemo")}
            </button>
          )}
          <button
            type="button"
            className="rounded-md p-2 text-ink md:hidden"
            aria-expanded={open}
            aria-label={open ? t("nav.close") : t("nav.menu")}
            onClick={() => setOpen((o) => !o)}
          >
            <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
              {open ? <path d="M5 5l10 10M15 5L5 15" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-line bg-paper px-4 pb-4 md:hidden" aria-label="Mobile">
          {[...(active ? MEMBER_NAV : []), ...NAV].map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="block border-b border-line py-3 text-base">
              {t(n.key)}
            </Link>
          ))}
          {active ? (
            <div className="mt-3 flex gap-2">
              <Link href="/app" onClick={() => setOpen(false)} className="flex-1 rounded-full bg-green py-2.5 text-center text-sm font-medium text-paper">
                {t("nav.openDemo")}
              </Link>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  demo.end();
                  router.push("/");
                }}
                className="rounded-full border border-line px-4 py-2.5 text-sm"
              >
                {t("nav.exitDemo")}
              </button>
            </div>
          ) : (
            <button type="button" onClick={tryDemo} className="mt-3 w-full rounded-full bg-ink py-2.5 text-sm font-medium text-paper">
              {t("nav.tryDemo")}
            </button>
          )}
        </nav>
      )}
    </header>
  );
}
