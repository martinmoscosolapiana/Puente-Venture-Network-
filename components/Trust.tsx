"use client";

import { useI18n } from "@/lib/i18n";

/** "Puente does not recommend, endorse or advise on any investment." */
export function Disclaimer({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  return <p className={`text-[11px] leading-snug text-muted ${className}`}>{t("trust.disclaimer")}</p>;
}
