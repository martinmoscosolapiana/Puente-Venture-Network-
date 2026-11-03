"use client";

import { SampleTag } from "@/components/SampleTag";
import { Disclaimer, VerifiedBadge } from "@/components/Trust";
import { useI18n } from "@/lib/i18n";
import type { MemberPublic, MemberView } from "@/types";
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
 * A member's public profile. Contact details come only from the members-only view, which
 * the server sends to logged-in members; without it they stay blurred and locked.
 */
export function MemberDetails({ member: m, view, onApply, onDemo }: { member: MemberPublic; view?: MemberView; onApply?: () => void; onDemo?: () => void }) {
  const { t, pick } = useI18n();
  const contact = view?.contact;
  const unlocked = !!contact?.email;
  const list = (prefix: string, xs: string[]) => xs.map((x) => t(`${prefix}.${x}`)).join(", ");

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full" style={{ background: TYPE_COLOR[m.type] }} aria-hidden />
        <span className="text-xs font-medium uppercase tracking-wider text-muted">
          {m.type === "investor" ? t(`investorKinds.${m.kind}`) : m.type === "incubator" ? t(`programmeTypes.${m.programmeType}`) : t("types.startup")}
        </span>
        <SampleTag className="ml-auto" />
      </div>
      <h2 className="mt-3 text-2xl font-semibold">{m.name}</h2>
      <VerifiedBadge verifiedAt={m.verifiedAt} className="mt-2" />

      {m.type === "startup" && (
        <>
          {m.description && <p className="mt-2 text-muted">{pick(m.description)}</p>}
          <dl className="mt-4">
            <Row label={t("fields.sector")}>{t(`sectors.${m.sector}`)}</Row>
            <Row label={t("fields.city")}>{m.city}, {m.department}</Row>
            <Row label={t("fields.stage")}>{t(`stages.${m.stage}`)}</Row>
            <Row label={t("fields.businessModel")}>{t(`businessModels.${m.businessModel}`)}</Row>
            {m.traction && <Row label={t("fields.traction")}>{pick(m.traction)}</Row>}
            {m.founded != null && <Row label={t("fields.founded")}>{m.founded}{m.teamSize != null && ` · ${t("fields.team")} ${m.teamSize}`}</Row>}
            {m.raising != null && <Row label={t("fields.raising")}>{m.raising ? t("common.yes") : t("common.no")}</Row>}
          </dl>
        </>
      )}

      {m.type === "investor" && (
        <>
          <p className="mt-2 text-muted">{pick(m.thesis)}</p>
          <dl className="mt-4">
            <Row label={t("fields.basedIn")}>{m.city}, {m.country}{m.diaspora && m.homeCity ? ` · ${t("fields.from")} ${m.homeCity}` : ""}</Row>
            <Row label={t("fields.role")}>
              {[m.invests && t("fields.invests"), m.mentors && t("fields.mentors"), m.diaspora && t("fields.diaspora")].filter(Boolean).join(" · ")}
            </Row>
            <Row label={t("fields.sectors")}>{list("sectors", m.sectors)}</Row>
            <Row label={t("fields.stages")}>{list("stages", m.stages)}</Row>
            {m.mentoringAreas.length > 0 && <Row label={t("fields.mentoringAreas")}>{m.mentoringAreas.join(", ")}</Row>}
          </dl>
        </>
      )}

      {m.type === "incubator" && (
        <>
          <p className="mt-2 text-muted">{pick(m.description)}</p>
          <dl className="mt-4">
            <Row label={t("fields.city")}>{m.city}</Row>
            <Row label={t("fields.format")}>{t(`formats.${m.format}`)}</Row>
            <Row label={t("fields.terms")}>{t("fields.termsLine", { equity: m.equityPct, funding: m.fundingUSD ? `US$${m.fundingUSD.toLocaleString("en-US")}` : t("common.none"), cost: m.costToFoundersUSD ? `US$${m.costToFoundersUSD}` : t("common.free") })}</Row>
            <Row label={t("fields.nextDeadline")}>{m.nextDeadline ?? t("fields.rolling")}</Row>
            <Row label={t("fields.outcome")}>{pick(m.outcomeStat)}</Row>
          </dl>
        </>
      )}

      <div className="relative mt-4 overflow-hidden rounded-xl border border-line" data-tour="contact-lock">
        <div className={`p-4 text-sm ${unlocked ? "" : "select-none blur-[5px]"}`} aria-hidden={!unlocked}>
          <p className="text-xs uppercase tracking-wider text-muted">{t("map.contact")}</p>
          <p className="mt-1">{unlocked ? contact.email : "name@example.com"}</p>
          <p>{unlocked ? (contact.phone ?? contact.linkedin ?? "") : "+57 300 000 0000"}</p>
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
                <button type="button" onClick={onDemo} data-tour="lock-demo" className="rounded-full border border-ink/25 px-3 py-1 text-xs font-medium">
                  {t("map.lockedDemo")}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
      {!unlocked && <p className="mt-2 text-xs text-muted">{t("map.lockedBody")}</p>}
      <Disclaimer className="mt-4 border-t border-line pt-3" />
    </div>
  );
}
