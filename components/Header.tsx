"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { appUrl } from "@/lib/config";
import { useI18n } from "@/lib/i18n";
import { Wordmark } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const NAV = [
  { href: "/#que-obtienes", key: "nav.get" },
  { href: "/#como-funciona", key: "nav.how" },
  { href: "/#mentores", key: "nav.mentors" },
  { href: "/#eventos", key: "nav.events" },
  { href: "/#faq", key: "nav.faq" },
];

export function Header() {
  const { t, locale, setLocale } = useI18n();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const langButton = (
    <button
      type="button"
      onClick={() => setLocale(locale === "en" ? "es" : "en")}
      className="rounded-md px-2 py-1.5 text-xs font-semibold tracking-wider text-muted transition-colors hover:text-ink"
      aria-label={t("nav.language")}
      lang={locale === "en" ? "es" : "en"}
    >
      {t("nav.languageShort")}
    </button>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        <Link href="/" className="flex items-center" onClick={() => setOpen(false)} aria-label="Puente Network">
          <Wordmark />
        </Link>

        <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label={t("nav.main")}>
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-md px-2.5 py-1.5 text-sm text-muted transition-colors hover:text-ink">
              {t(n.key)}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          {langButton}
          <ThemeToggle />
          <a href={appUrl("members", locale)} className="hidden rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-verde sm:inline-flex">
            {t("nav.members")}
          </a>
          <Link
            href="/apply"
            aria-current={pathname === "/apply" ? "page" : undefined}
            className="hidden rounded-full bg-verde px-4 py-2 text-sm font-semibold text-on-verde shadow-sm transition hover:bg-verde-hover sm:inline-flex"
          >
            {t("nav.apply")}
          </Link>
          <button
            type="button"
            className="rounded-md p-2 text-ink lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t("nav.close") : t("nav.menu")}
            onClick={() => setOpen((o) => !o)}
          >
            <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              {open ? <path d="M5 5l10 10M15 5L5 15" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" className="border-t border-line bg-paper px-4 pb-4 lg:hidden" aria-label={t("nav.mobile")}>
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="block border-b border-line py-3 text-base">
              {t(n.key)}
            </Link>
          ))}
          <Link href="/apply" onClick={() => setOpen(false)} className="mt-3 flex w-full justify-center rounded-full bg-verde px-4 py-3 font-semibold text-on-verde">
            {t("nav.apply")}
          </Link>
          <a href={appUrl("members", locale)} className="mt-2 flex w-full justify-center rounded-full border border-line px-4 py-3 font-semibold">
            {t("nav.members")}
          </a>
        </nav>
      )}
    </header>
  );
}
