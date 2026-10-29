"use client";

import { useI18n } from "@/lib/i18n";
import { isVerificationCurrent } from "@/lib/vetting";

/** "Verified September 2026". Never "recommended" or "endorsed". Hidden once verification has expired. */
export function VerifiedBadge({ verifiedAt, className = "" }: { verifiedAt: string | null; className?: string }) {
  const { t, locale } = useI18n();
  if (!verifiedAt || !isVerificationCurrent(verifiedAt)) return null;
  const when = new Date(`${verifiedAt}T00:00:00Z`).toLocaleDateString(locale === "es" ? "es-CO" : "en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full bg-green-soft px-2 py-0.5 text-[11px] font-medium text-green ${className}`}>
      <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="M3.5 8.5l3 3 6-7" />
      </svg>
      {t("trust.verified", { when })}
    </span>
  );
}

/** Shown in the footer and on every profile. */
export function Disclaimer({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  return <p className={`text-[11px] leading-snug text-muted ${className}`}>{t("trust.disclaimer")}</p>;
}
