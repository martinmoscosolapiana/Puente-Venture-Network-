"use client";

import { SampleTag } from "@/components/SampleTag";
import { compactUSD } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import type { Member } from "@/types";
import { TYPE_COLOR } from "./MapView";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] gap-2 border-t border-line py-2 text-sm">
      <dt className="text-muted">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/**
 * A member's public profile. Contact details are blurred and locked unless `unlocked`
 * (only the logged-in demo account unlocks them, and they are fake).
 */
export function MemberDetails({ member: m, unlocked, onApply, onDemo }: { member: Member; unlocked: boolean; onApply?: () => void; onDemo?: () => void }) {
  const { t, pick, locale } = useI18n();
  const usd = (r: [number, number]) => `US$${compactUSD(r[0], locale)}–${compactUSD(r[1], locale)}`;

  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full" style={{ background: TYPE_COLOR[m.type] }} aria-hidden />
        <span className="text-xs font-medium uppercase tracking-wider text-muted">
          {m.type === "investor" ? t(`investorTypes.${m.investorType}`) : t(`types.${m.type}`)}
        </span>
        <SampleTag className="ml-auto" />
      </div>
      <h2 className="mt-3 text-2xl font-semibold">{m.name}</h2>

      {m.type === "startup" && (
        <>
          <p className="mt-1 text-muted">{pick(m.description)}</p>
          <dl className="mt-4">
            <Row label={t("map.filterSector")}>{t(`sectors.${m.sector}`)}</Row>
            <Row label={t("map.filterCity")}>{m.city} · {m.district}</Row>
            <Row label={t("map.filterStage")}>{t(`stages.${m.stage}`)}</Row>
            <Row label={t("map.traction")}>{pick(m.traction)}</Row>
            <Row label={t("map.founded")}>{m.founded} · {t("map.team")} {m.teamSize}</Row>
            <Row label={t("map.raising")}>{m.raising.active && m.raising.targetUSD ? usd(m.raising.targetUSD) : t("map.notRaising")}</Row>
          </dl>
        </>
      )}

      {m.type === "investor" && (
        <>
          <p className="mt-1 text-muted">{pick(m.thesis)}</p>
          <dl className="mt-4">
            <Row label={t("map.filterSector")}>{m.sectors.map((s) => t(`sectors.${s}`)).join(", ")}</Row>
            <Row label={t("map.filterStage")}>{m.stages.map((s) => t(`stages.${s}`)).join(", ")}</Row>
            <Row label={t("map.cheque")}>{usd(m.chequeUSD)}</Row>
            <Row label={t("map.regionsCovered")}>{m.regions.map((r) => t(`regions.${r}`)).join(", ")}</Row>
            <Row label={t("map.filterCity")}>{m.city}</Row>
          </dl>
        </>
      )}

      {m.type === "diaspora" && (
        <>
          <p className="mt-1 text-muted">{pick(m.background)}</p>
          <dl className="mt-4">
            <Row label={t("map.basedIn")}>{m.cityAbroad}</Row>
            <Row label={t("map.from")}>{m.homeCity}</Row>
            <Row label={t("map.filterSector")}>{pick(m.expertise)}</Row>
            <Row label={t("map.offers")}>{m.offering.map((o) => t(`offering.${o}`)).join(", ")}</Row>
            <Row label={t("map.availability")}>{pick(m.availability)}</Row>
          </dl>
        </>
      )}

      <div className="relative mt-4 overflow-hidden rounded-xl border border-line" data-tour="contact-lock">
        <div className={`p-4 text-sm ${unlocked ? "" : "select-none blur-[5px]"}`} aria-hidden={!unlocked}>
          <p className="text-xs uppercase tracking-wider text-muted">{t("map.contact")}</p>
          <p className="mt-1">{unlocked ? m.contact.email : "name@example.com"}</p>
          <p>{unlocked ? (m.contact.phone ?? m.contact.linkedin ?? "") : "+57 300 000 0000"}</p>
        </div>
        {!unlocked && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-surface/70 p-3 text-center">
            <svg viewBox="0 0 20 20" className="h-5 w-5 text-ink" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <rect x="4" y="9" width="12" height="8" rx="1.5" />
              <path d="M7 9V6.5a3 3 0 0 1 6 0V9" />
            </svg>
            <p className="text-sm font-semibold">{t("map.lockedTitle")}</p>
            <div className="flex gap-2">
              {onApply && (
                <button type="button" onClick={onApply} className="rounded-full bg-ink px-3 py-1 text-xs font-medium text-paper">
                  {t("map.lockedApply")}
                </button>
              )}
              {onDemo && (
                <button type="button" onClick={onDemo} className="rounded-full border border-ink/25 px-3 py-1 text-xs font-medium">
                  {t("map.lockedDemo")}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
      {!unlocked && <p className="mt-2 text-xs text-muted">{t("map.lockedBody")}</p>}
    </div>
  );
}
