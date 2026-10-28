"use client";

import { SampleTag } from "@/components/SampleTag";
import { compactUSD } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import type { DiasporaMember } from "@/types";

export function DiasporaCard({ member: d }: { member: DiasporaMember }) {
  const { t, pick, locale } = useI18n();
  return (
    <article className="rounded-2xl border border-line bg-surface p-5" data-tour={`diaspora-${d.id}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-wider text-ochre">
          {d.cityAbroad} → {d.homeCity}
        </p>
        <SampleTag />
      </div>
      <h3 className="mt-2 text-lg font-semibold">{d.name}</h3>
      <p className="mt-2 text-sm">{pick(d.background)}</p>
      <dl className="mt-3 space-y-1 text-sm">
        <div className="flex gap-2"><dt className="text-muted">{t("map.offers")}:</dt><dd>{d.offering.map((o) => t(`offering.${o}`)).join(", ")}</dd></div>
        {d.chequeUSD && (
          <div className="flex gap-2"><dt className="text-muted">{t("map.cheque")}:</dt><dd>US${compactUSD(d.chequeUSD[0], locale)}–{compactUSD(d.chequeUSD[1], locale)}</dd></div>
        )}
        <div className="flex gap-2"><dt className="text-muted">{t("map.availability")}:</dt><dd>{pick(d.availability)}</dd></div>
      </dl>
    </article>
  );
}
