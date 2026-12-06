"use client";

import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/config";
import { useI18n } from "@/lib/i18n";
import { Wordmark } from "./Logo";

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="on-dark bg-bosque text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 text-sm md:grid-cols-[1.4fr_auto_auto_auto]">
        <div className="space-y-3">
          <Wordmark tone="dark" />
          <p className="max-w-md text-white/85">{t("footer.tagline")}</p>
          <p className="max-w-xl text-white/85">{t("trust.disclaimer")}</p>
          <p className="max-w-xl text-white/85">
            {t("footer.dataPolicy")}{" "}
            <Link href="/privacidad" className="text-menta underline underline-offset-2 hover:text-white">{t("footer.dataPolicyLink")}</Link>
          </p>
          <p className="text-white/85">
            {t("footer.contact")}: <a href={`mailto:${CONTACT_EMAIL}`} className="text-menta underline underline-offset-2 hover:text-white">{CONTACT_EMAIL}</a>
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 md:flex-col" aria-label={t("nav.footer")}>
          <Link href="/apply" className="text-white/85 hover:text-white">{t("nav.apply")}</Link>
          <Link href="/#como-funciona" className="text-white/85 hover:text-white">{t("nav.how")}</Link>
          <Link href="/#faq" className="text-white/85 hover:text-white">{t("nav.faq")}</Link>
          <Link href="/map" className="text-white/85 hover:text-white">{t("nav.map")}</Link>
        </nav>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 md:flex-col" aria-label={t("nav.jobsFooter")}>
          <Link href="/empleos" className="text-white/85 hover:text-white">{t("nav.jobs")}</Link>
          <Link href="/mapa" className="text-white/85 hover:text-white">{t("nav.ecosystem")}</Link>
          <Link href="/primer-empleo" className="text-white/85 hover:text-white">{t("nav.firstJob")}</Link>
          <Link href="/startup-o-corporativo" className="text-white/85 hover:text-white">{t("nav.guide")}</Link>
          <Link href="/historias" className="text-white/85 hover:text-white">{t("nav.stories")}</Link>
          <Link href="/embajadores" className="text-white/85 hover:text-white">{t("nav.ambassadors")}</Link>
          <Link href="/fellows" className="text-white/85 hover:text-white">{t("nav.fellows")}</Link>
        </nav>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 md:flex-col" aria-label={t("nav.footer2")}>
          <Link href="/events" className="text-white/85 hover:text-white">{t("nav.events")}</Link>
          <Link href="/about" className="text-white/85 hover:text-white">{t("nav.about")}</Link>
          <Link href="/privacidad" className="text-white/85 hover:text-white">{t("nav.privacy")}</Link>
        </nav>
      </div>
      <div className="border-t border-white/15">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-white/75">© {new Date().getFullYear()} Puente Network</p>
      </div>
    </footer>
  );
}
