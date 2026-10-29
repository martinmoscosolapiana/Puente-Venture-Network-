"use client";

import { SampleTag } from "@/components/SampleTag";
import { Disclaimer, VerifiedBadge } from "@/components/Trust";
import { toUSD } from "@/lib/config";
import { compactUSD } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import type { IncubatorMemberView, InvestorMemberView, StartupMemberView } from "@/types";

function Card({ children }: { children: React.ReactNode }) {
  return <article className="flex h-full flex-col rounded-2xl border border-line bg-surface p-4">{children}</article>;
}

function Head({ name, sub, verifiedAt }: { name: string; sub: string; verifiedAt: string | null }) {
  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-semibold">{name}</h2>
          <p className="text-xs text-muted">{sub}</p>
        </div>
        <SampleTag />
      </div>
      <VerifiedBadge verifiedAt={verifiedAt} className="mt-2 self-start" />
    </>
  );
}

function Facts({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-muted">{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function ContactLine({ email, extra }: { email: string; extra?: string }) {
  return (
    <p className="mt-3 border-t border-line pt-2 text-xs">
      <a href={`mailto:${email}`} className="underline underline-offset-2">{email}</a>
      {extra && <span className="text-muted"> · {extra}</span>}
    </p>
  );
}

export function StartupCard({ s }: { s: StartupMemberView }) {
  const { t, pick, locale } = useI18n();
  const m = s.members;
  return (
    <Card>
      <Head name={s.name} sub={`${t(`sectors.${s.sector}`)} · ${t(`stages.${s.stage}`)} · ${s.city}, ${s.department}`} verifiedAt={s.verifiedAt} />
      <p className="mt-2 text-sm">{pick(s.description)}</p>
      <Facts
        rows={[
          [t("fields.businessModel"), t(`businessModels.${s.businessModel}`)],
          [t("fields.revenueBand"), t(`revenueBands.${m.revenueBand}`)],
          [t("fields.team"), `${s.teamSize} · ${t("fields.inColombia", { pct: m.teamInColombiaPct })}`],
          [t("fields.raising"), s.raising && m.roundSizeUSD ? `US$${compactUSD(m.roundSizeUSD, locale)}` : t("common.no")],
          [t("fields.fundingFrom"), m.fundingFrom.map((f) => t(`fundingSources.${f}`)).join(", ")],
          [t("fields.founders"), m.founders.map((f) => `${f.name} (${f.role})`).join(", ")],
          ...(s.acceleratorAlumni.length ? [[t("fields.alumni"), s.acceleratorAlumni.join(", ")] as [string, string]] : []),
        ]}
      />
      <ContactLine email={s.contact.email} extra={s.contact.phone} />
      <Disclaimer className="mt-2" />
    </Card>
  );
}

export function InvestorCard({ i }: { i: InvestorMemberView }) {
  const { t, pick, locale } = useI18n();
  const m = i.members;
  const c = m.cheque;
  return (
    <Card>
      <Head name={i.name} sub={`${t(`investorKinds.${i.kind}`)} · ${i.city}, ${i.country}`} verifiedAt={i.verifiedAt} />
      <p className="mt-2 text-sm">{pick(i.thesis)}</p>
      <Facts
        rows={[
          [t("fields.role"), [i.invests && t("fields.invests"), i.mentors && t("fields.mentors"), i.diaspora && t("fields.diaspora")].filter(Boolean).join(" · ")],
          ...(c
            ? [[t("fields.cheque"), `${c.currency === "COP" ? "COP " + compactUSD(c.min, locale) + "–" + compactUSD(c.max, locale) + " · " : ""}US$${compactUSD(toUSD(c.min, c.currency), locale)}–${compactUSD(toUSD(c.max, c.currency), locale)}`] as [string, string]]
            : []),
          [t("fields.stages"), i.stages.map((s) => t(`stages.${s}`)).join(", ")],
          [t("fields.sectors"), i.sectors.map((s) => t(`sectors.${s}`)).join(", ")],
          ...(m.leadFollow ? [[t("fields.leadFollow"), t(`leadFollow.${m.leadFollow}`)] as [string, string]] : []),
          ...(i.mentoringAreas.length ? [[t("fields.mentoringAreas"), i.mentoringAreas.join(", ")] as [string, string]] : []),
          [t("fields.languages"), i.languages.map((l) => t(`languages.${l}`)).join(", ")],
        ]}
      />
      <ContactLine email={i.contact.email} extra={i.contact.linkedin} />
      <Disclaimer className="mt-2" />
    </Card>
  );
}

export function IncubatorCard({ p }: { p: IncubatorMemberView }) {
  const { t, pick } = useI18n();
  return (
    <Card>
      <Head name={p.name} sub={`${t(`programmeTypes.${p.programmeType}`)} · ${p.city} · ${t(`formats.${p.format}`)}`} verifiedAt={p.verifiedAt} />
      <p className="mt-2 text-sm">{pick(p.description)}</p>
      <Facts
        rows={[
          [t("fields.sectors"), p.sectorFocus.map((s) => t(`sectors.${s}`)).join(", ")],
          [t("fields.stages"), p.stageFocus.map((s) => t(`stages.${s}`)).join(", ")],
          [t("fields.equity"), `${p.equityPct}%`],
          [t("fields.funding"), p.fundingUSD ? `US$${p.fundingUSD.toLocaleString("en-US")}` : t("common.none")],
          [t("fields.cost"), p.costToFoundersUSD ? `US$${p.costToFoundersUSD}` : t("common.free")],
          [t("fields.nextDeadline"), p.nextDeadline ?? t("fields.rolling")],
          [t("fields.cohorts"), String(p.cohortsCompleted)],
          [t("fields.outcome"), pick(p.outcomeStat)],
        ]}
      />
      <p className="mt-2 text-xs">
        <a href={p.alumniUrl} className="underline underline-offset-2" target="_blank" rel="noreferrer">{t("fields.alumniList")}</a>
      </p>
      <ContactLine email={p.contact.email} />
      <Disclaimer className="mt-2" />
    </Card>
  );
}
