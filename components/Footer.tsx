"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { Logo } from "./Logo";
import { Disclaimer } from "./Trust";

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm text-muted md:grid-cols-[1fr_auto]">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-ink">
            <Logo className="h-5 w-5 text-green" />
            <span className="font-serif font-semibold">Puente Venture Network</span>
          </div>
          <Disclaimer className="max-w-xl text-sm font-medium text-ink" />
          <p className="max-w-xl">{t("footer.disclosure")}</p>
          <p className="max-w-xl">{t("footer.samples")}</p>
          <p className="text-xs">{t("footer.mapData")}</p>
        </div>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 md:flex-col" aria-label="Footer">
          <Link href="/map" className="hover:text-ink">{t("nav.map")}</Link>
          <Link href="/apply" className="hover:text-ink">{t("nav.apply")}</Link>
          <Link href="/events" className="hover:text-ink">{t("nav.events")}</Link>
          <Link href="/impact" className="hover:text-ink">{t("nav.impact")}</Link>
          <Link href="/about" className="hover:text-ink">{t("nav.about")}</Link>
          <Link href="/privacidad" className="hover:text-ink">{t("nav.privacy")}</Link>
        </nav>
      </div>
    </footer>
  );
}
