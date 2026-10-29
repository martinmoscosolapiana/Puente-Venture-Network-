"use client";

import { SampleTag } from "@/components/SampleTag";
import { Disclaimer, VerifiedBadge } from "@/components/Trust";
import { useI18n } from "@/lib/i18n";
import { compactUSD } from "@/lib/format";
import { toUSD } from "@/lib/config";
import type { InvestorMemberView } from "@/types";

/** A diaspora investor or mentor, shown to logged-in members. */
export function DiasporaCard({ member: d }: { member: InvestorMemberView }) {
  const { t, pick, locale } = useI18n();
  const c = d.members.cheque;
  const offers = [d.mentors && t("offering.mentoring"), d.invests && t("offering.angel")].filter(Boolean).join(", ");
  return (
    <article className="rounded-2xl border border-line bg-surface p-5" data-tour={`diaspora-${d.id}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-wider text-ochre">
          {d.city} → {d.homeCity}
        </p>
        <SampleTag />
      </div>
      <h3 className="mt-2 text-lg font-semibold">{d.name}</h3>
      <VerifiedBadge verifiedAt={d.verifiedAt} className="mt-1" />
      <p className="mt-2 text-sm">{pick(d.thesis)}</p>
      <dl className="mt-3 space-y-1 text-sm">
        <div className="flex gap-2"><dt className="text-muted">{t("fields.offers")}:</dt><dd>{offers}</dd></div>
        {c && (
          <div className="flex gap-2">
            <dt className="text-muted">{t("fields.cheque")}:</dt>
            <dd>US${compactUSD(toUSD(c.min, c.currency), locale)}–{compactUSD(toUSD(c.max, c.currency), locale)}</dd>
          </div>
        )}
        {d.members.availability && (
          <div className="flex gap-2"><dt className="text-muted">{t("fields.availability")}:</dt><dd>{pick(d.members.availability)}</dd></div>
        )}
      </dl>
      <Disclaimer className="mt-3 border-t border-line pt-2" />
    </article>
  );
}
