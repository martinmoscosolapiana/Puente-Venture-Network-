"use client";

import { useI18n } from "@/lib/i18n";

export function MapLegend({ gap }: { gap: boolean }) {
  const { t } = useI18n();
  const dot = (color: string, label: string) => (
    <li className="flex items-center gap-2">
      <span className="h-3 w-3 rounded-full border-2 border-paper shadow" style={{ background: color }} aria-hidden />
      {label}
    </li>
  );

  return (
    <div className="mt-5 border-t border-line pt-3 text-xs">
      <ul className="space-y-1.5">
        {dot("var(--clay)", t("types.startups"))}
        {dot("var(--green)", t("types.investors"))}
        {dot("var(--ochre)", t("types.diasporaPlural"))}
        <li className="flex items-center gap-2">
          <span className="ml-0.5 h-2.5 w-2.5 rotate-45 bg-ink" aria-hidden />
          {t("map.layerDeals")}
        </li>
      </ul>
      {gap && (
        <div className="mt-3 rounded-lg bg-paper p-2" data-tour="gap-legend">
          <p className="font-semibold">{t("map.gapLegendTitle")}</p>
          <ul className="mt-1.5 space-y-1">
            <li className="flex items-center gap-2"><span className="h-3 w-4 rounded-sm bg-[#b0532c]/50" />{t("map.gapLegendStartupsNoCapital")}</li>
            <li className="flex items-center gap-2"><span className="h-3 w-4 rounded-sm bg-[#1f4d3a]/55" />{t("map.gapLegendCapital")}</li>
            <li className="flex items-center gap-2"><span className="h-3 w-4 rounded-sm border border-line" />{t("map.gapLegendNone")}</li>
          </ul>
          <p className="mt-2 text-muted">{t("map.gapLegendNote")}</p>
        </div>
      )}
    </div>
  );
}
