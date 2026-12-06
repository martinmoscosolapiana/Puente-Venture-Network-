"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import { Wordmark } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  const { t, locale, setLocale } = useI18n();
  const pathname = usePathname();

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
      <div className={`mx-auto flex h-16 items-center gap-4 px-4 ${pathname?.startsWith("/mapa") ? "max-w-none lg:px-5" : "max-w-6xl"}`}>
        <Link href="/" className="flex items-center" aria-label="Puente Network">
          <Wordmark />
        </Link>

        <nav className="ml-2 flex items-center sm:ml-6" aria-label={t("nav.main")}>
          <Link
            href="/mapa"
            aria-current={pathname?.startsWith("/mapa") ? "page" : undefined}
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:text-ink aria-[current=page]:bg-niebla aria-[current=page]:text-ink"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-verde" aria-hidden />
            {t("nav.radar")}
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          {langButton}
          <ThemeToggle />
          <Link
            href="/apply"
            aria-current={pathname === "/apply" ? "page" : undefined}
            className="hidden rounded-full bg-verde px-4 py-2 text-sm font-semibold text-on-verde shadow-sm transition hover:bg-verde-hover sm:inline-flex"
          >
            {t("nav.apply")}
          </Link>
        </div>
      </div>
    </header>
  );
}
