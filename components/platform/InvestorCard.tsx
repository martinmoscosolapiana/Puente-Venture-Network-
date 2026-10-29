"use client";

import Link from "next/link";
import { SECTOR_COLOR, TextBadge } from "@/components/brand/Brand";
import { SampleTag } from "@/components/SampleTag";
import { VerifiedBadge } from "@/components/Trust";
import { toUSD } from "@/lib/config";
import { compactUSD } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import type { InvestorMemberView, InvestorPublic } from "@/types";

/** The "Demo profile – not a member" tag for the a16z profile. */
export function DemoProfileTag({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full border border-dashed border-caribe px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-caribe ${className}`}>
      {t("platform.demoProfile")}
    </span>
  );
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /^[A-ZÁÉÍÓÚÑ]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("");

export function InvestorAvatar({ inv, size = 48 }: { inv: InvestorPublic; size?: number }) {
  if (inv.demoProfile) return <TextBadge text={inv.badgeText ?? ""} size={size} />;
  const color = SECTOR_COLOR[inv.sectors[0] ?? "saas"];
  return (
    <span className="flex shrink-0 items-center justify-center rounded-full font-serif font-semibold text-white" style={{ width: size, height: size, background: color, fontSize: size * 0.36 }} aria-hidden>
      {initials(inv.name)}
    </span>
  );
}

export function chequeLabel(inv: InvestorMemberView, locale: "en" | "es", notStated: string) {
  const c = inv.members.cheque;
  if (!c) return notStated;
  const usd = `US$${compactUSD(toUSD(c.min, c.currency), locale)}–${compactUSD(toUSD(c.max, c.currency), locale)}`;
  return c.currency === "COP" ? `COP ${compactUSD(c.min, locale)}–${compactUSD(c.max, locale)} (≈ ${usd})` : usd;
}

export function InvestorCard({ inv, href, fit }: { inv: InvestorMemberView; href: string; fit?: number }) {
  const { t, pick, locale } = useI18n();
  const abroad = inv.country !== "Colombia";
  return (
    <Link
      href={href}
      data-demo={`card-${inv.id}`}
      className="group flex h-full flex-col rounded-3xl border border-line bg-surface p-5 shadow-sm outline-none transition duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:ring-2 focus-visible:ring-maiz active:scale-[0.99]"
    >
      <div className="flex items-start gap-3">
        <InvestorAvatar inv={inv} />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold leading-tight">{inv.name}</h3>
          <p className="text-xs text-muted">
            {t(`investorKinds.${inv.kind}`)} · {inv.city}
            {abroad && !inv.demoProfile ? `, ${inv.country}` : ""}
          </p>
        </div>
        {inv.demoProfile ? <DemoProfileTag /> : <SampleTag />}
      </div>
      {!inv.demoProfile && <VerifiedBadge verifiedAt={inv.verifiedAt} className="mt-2 self-start" />}
      <p className="mt-3 line-clamp-2 text-sm">{pick(inv.thesis)}</p>
      <dl className="mt-3 space-y-1 text-xs">
        <div className="flex gap-2">
          <dt className="text-muted">{t("fields.cheque")}:</dt>
          <dd className="font-medium">{inv.invests ? chequeLabel(inv, locale, t("platform.notStated")) : t("platform.mentorOnly")}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="text-muted">{t("fields.stages")}:</dt>
          <dd>{inv.stages.length ? inv.stages.map((s) => t(`stages.${s}`)).join(", ") : t("platform.notStated")}</dd>
        </div>
      </dl>
      <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
        {inv.diaspora && <span className="rounded-full bg-maiz/25 px-2 py-0.5 text-[11px] font-medium">{t("platform.diasporaTag", { city: inv.homeCity ?? "" })}</span>}
        {inv.mentors && <span className="rounded-full bg-green-soft px-2 py-0.5 text-[11px] font-medium text-green">{t("fields.mentors")}</span>}
        {fit != null && fit > 0 && <span className="ml-auto rounded-full bg-ink px-2 py-0.5 text-[11px] font-semibold text-paper">{t("platform.fit", { n: fit })}</span>}
      </div>
    </Link>
  );
}
