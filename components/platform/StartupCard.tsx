"use client";

import Link from "next/link";
import { BrandCover, SECTOR_COLOR, SectorIcon, StartupLogo } from "@/components/brand/Brand";
import { SampleTag } from "@/components/SampleTag";
import { VerifiedBadge } from "@/components/Trust";
import { useI18n } from "@/lib/i18n";
import type { StartupMemberView } from "@/types";

export function SectorChip({ sector }: { sector: StartupMemberView["sector"] }) {
  const { t } = useI18n();
  return (
    <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-white" style={{ background: SECTOR_COLOR[sector] }}>
      <SectorIcon sector={sector} className="h-3.5 w-3.5" />
      {t(`sectors.${sector}`)}
    </span>
  );
}

export function StageChip({ stage }: { stage: StartupMemberView["stage"] }) {
  const { t } = useI18n();
  return <span className="rounded-full border border-line px-2 py-0.5 text-[11px] font-medium">{t(`stages.${stage}`)}</span>;
}

export function CityLabel({ city }: { city: string }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-[11px] text-muted">
      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
        <path d="M10 17s5-4.5 5-9a5 5 0 0 0-10 0c0 4.5 5 9 5 9z" />
        <circle cx="10" cy="8" r="1.8" />
      </svg>
      {city}
    </span>
  );
}

/**
 * A startup in the feed. Every company looks different: its own generated mark, cover and colours,
 * and one standout number shown large.
 */
export function StartupCard({ s, href, compact = false }: { s: StartupMemberView; href: string; compact?: boolean }) {
  const { t, pick } = useI18n();
  return (
    <Link
      href={href}
      data-demo={`card-${s.id}`}
      className="group relative block h-full overflow-hidden rounded-3xl border border-line bg-surface shadow-sm outline-none transition duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:ring-2 focus-visible:ring-maiz active:translate-y-0 active:scale-[0.99]"
      style={{ ["--brand" as string]: s.brand.primary }}
    >
      <div className={`relative overflow-hidden ${compact ? "h-16" : "h-24"}`}>
        <BrandCover brand={s.brand} id={s.id} className="h-full w-full transition-transform duration-500 group-hover:scale-110" />
        {s.raising && (
          <span className="absolute right-0 top-3 rounded-l-full bg-maiz py-1 pl-3 pr-2.5 text-[11px] font-bold uppercase tracking-wider text-[#1b1a17] shadow">
            {t("platform.raisingNow")}
          </span>
        )}
      </div>
      <div className="px-4 pb-4">
        <div className="relative z-10 -mt-7 flex items-end justify-between gap-2">
          <StartupLogo name={s.name} brand={s.brand} size={56} className="ring-4 ring-surface transition-transform duration-300 group-hover:-rotate-3" />
          <SampleTag />
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
          <h3 className="text-lg font-semibold leading-tight">{s.name}</h3>
          <VerifiedBadge verifiedAt={s.verifiedAt} />
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <SectorChip sector={s.sector} />
          <StageChip stage={s.stage} />
          <CityLabel city={s.city} />
        </div>
        <p className="mt-3 border-l-4 pl-3 font-serif text-2xl font-semibold leading-tight" style={{ borderColor: s.brand.primary }}>
          {pick(s.members.highlight)}
        </p>
        {!compact && <p className="mt-2 line-clamp-2 text-sm text-muted">{pick(s.description)}</p>}
      </div>
    </Link>
  );
}
