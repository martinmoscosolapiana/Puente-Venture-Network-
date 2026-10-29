"use client";

import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/config";
import { useI18n } from "@/lib/i18n";
import { Logo } from "./Logo";
import { Disclaimer } from "./Trust";

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm text-muted md:grid-cols-[1fr_auto_auto]">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-ink">
            <Logo className="h-5 w-5 text-green" />
            <span className="font-serif font-semibold">Puente Venture Network</span>
          </div>
          <Disclaimer className="max-w-xl text-sm font-medium text-ink" />
          <p className="max-w-xl">{t("footer.disclosure")}</p>
          <p className="max-w-xl">
            {t("footer.dataPolicy")}{" "}
            <Link href="/privacidad" className="underline underline-offset-2 hover:text-ink">{t("footer.dataPolicyLink")}</Link>
          </p>
          <p>
            {t("footer.contact")}: <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-2 hover:text-ink">{CONTACT_EMAIL}</a>
          </p>
          <p className="text-xs">{t("footer.samples")} {t("footer.mapData")}</p>
        </div>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 md:flex-col" aria-label="Footer">
          <Link href="/apply" className="hover:text-ink">{t("nav.apply")}</Link>
          <Link href="/demo" className="hover:text-ink">{t("nav.viewApp")}</Link>
          <Link href="/map" className="hover:text-ink">{t("nav.map")}</Link>
          <Link href="/events" className="hover:text-ink">{t("nav.events")}</Link>
        </nav>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 md:flex-col" aria-label="Footer 2">
          <Link href="/impact" className="hover:text-ink">{t("nav.impact")}</Link>
          <Link href="/about" className="hover:text-ink">{t("nav.about")}</Link>
          <Link href="/privacidad" className="hover:text-ink">{t("nav.privacy")}</Link>
        </nav>
      </div>
    </footer>
  );
}
