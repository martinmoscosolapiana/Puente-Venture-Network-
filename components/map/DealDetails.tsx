"use client";

import { compactUSD, formatDealDate } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import type { Deal } from "@/types";

/** A public, sourced funding round. Never shows member features (scores, intros, contact). */
export function DealDetails({ deal: d }: { deal: Deal }) {
  const { t, locale } = useI18n();
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wider text-muted">{t("map.dealRecord")}</p>
      <h2 className="mt-2 text-2xl font-semibold">{d.startup}</h2>
      <p className="text-sm text-muted">
        {d.sector} · {d.city}
      </p>
      <dl className="mt-4 text-sm">
        {[
          [t("map.round"), d.roundType],
          [t("map.amount"), d.amountUSD ? `US$${compactUSD(d.amountUSD, locale)}` : t("map.undisclosed")],
          [t("map.date"), d.date ? formatDealDate(d.date, locale) : null],
          [t("map.dealInvestors"), d.investors.join(", ")],
        ]
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-2 border-t border-line py-2">
              <dt className="text-muted">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
      </dl>
      {d.notes && <p className="mt-2 text-xs text-muted">{d.notes}</p>}
      {d.locationPrecision === "city" && <p className="mt-2 text-xs text-muted">{t("map.cityPrecision")}</p>}
      {d.sourceUrl && (
        <a
          href={d.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex items-center gap-1 rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper"
        >
          {t("map.viewSource")} ↗
        </a>
      )}
      <p className="mt-4 border-t border-line pt-3 text-xs text-muted">{t("map.dealRecordNote")}</p>
    </div>
  );
}
