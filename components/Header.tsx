"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useDemo } from "@/lib/demo";
import { useI18n } from "@/lib/i18n";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const NAV = [
  { href: "/#como-funciona", key: "nav.how" },
  { href: "/#para-quien", key: "nav.who" },
  { href: "/#confianza", key: "nav.trust" },
  { href: "/#faq", key: "nav.faq" },
  { href: "/apply", key: "nav.apply" },
];

interface HeaderProps {
  /** Overrides the demo session. The recorded tour (/tour) uses this. */
  demoActive?: boolean;
  /** Called instead of opening the demo (the recorded tour). */
  onTryDemo?: () => void;
}

export function Header({ demoActive, onTryDemo }: HeaderProps) {
  const { t, locale, setLocale } = useI18n();
  const demo = useDemo();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = demoActive ?? demo.active;

  const appButton = (cls: string) =>
    onTryDemo ? (
      active ? (
        <span className={cls}>{t("nav.openApp")}</span>
      ) : (
        <button type="button" onClick={onTryDemo} data-tour="try-demo" className={cls}>
          {t("nav.viewApp")}
        </button>
      )
    ) : (
      <Link href={active ? "/app" : "/demo"} onClick={() => setOpen(false)} data-tour="try-demo" className={cls}>
        {active ? t("nav.openApp") : t("nav.viewApp")}
      </Link>
    );

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/75">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 text-ink" onClick={() => setOpen(false)}>
          <Logo className="h-6 w-6 text-green" />
          <span className="font-serif text-lg font-semibold tracking-tight">Puente</span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={`rounded-md px-2.5 py-1.5 text-sm transition-colors hover:text-ink ${pathname === n.href ? "text-ink" : "text-muted"}`}>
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
          {appButton("hidden rounded-full bg-ink px-3.5 py-1.5 text-sm font-medium text-paper transition-opacity hover:opacity-90 sm:block")}
          <button
            type="button"
            className="rounded-md p-2 text-ink lg:hidden"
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
        <nav className="border-t border-line bg-paper px-4 pb-4 lg:hidden" aria-label="Mobile">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="block border-b border-line py-3 text-base">
              {t(n.key)}
            </Link>
          ))}
          {appButton("mt-3 block w-full rounded-full bg-ink py-2.5 text-center text-sm font-medium text-paper")}
        </nav>
      )}
    </header>
  );
}
