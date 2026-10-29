"use client";

import { memberViewById, useDirectory } from "@/lib/directory";
import { useI18n } from "@/lib/i18n";
import type { MatchReason } from "@/types";

/** Turns a reason (key + raw values) into a sentence in the current language. */
export function useReasonText() {
  const { t, pick } = useI18n();
  const { members } = useDirectory();
  return (r: MatchReason) => {
    const template = t(`app.reasons.${r.key}`);
    // Sector and stage names are lower case mid-sentence ("Backed 3 agritech companies at seed").
    const lower = (s: string, name: string) => (template.startsWith(`{${name}}`) ? s : s.toLowerCase());
    const vars: Record<string, string | number> = { ...r.vars };
    if (typeof r.vars.sector === "string") vars.sector = lower(t(`sectors.${r.vars.sector}`), "sector");
    if (typeof r.vars.stage === "string") vars.stage = lower(t(`stages.${r.vars.stage}`), "stage");
    if (typeof r.vars.region === "string") vars.region = t(`regions.${r.vars.region}`);
    if (r.vars.availabilityId) {
      const ref = memberViewById(members, String(r.vars.availabilityId));
      const a = ref?.type === "investor" ? ref.members.availability : null;
      vars.availability = a ? pick(a).toLowerCase() : t("app.onRequest");
    }
    return t(`app.reasons.${r.key}`, vars);
  };
}

export function ReasonList({ reasons }: { reasons: MatchReason[] }) {
  const text = useReasonText();
  return (
    <ul className="space-y-1.5">
      {reasons.map((r) => (
        <li key={r.key} className="flex gap-2 text-sm">
          <svg viewBox="0 0 16 16" className="mt-0.5 h-4 w-4 shrink-0 text-green" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M3.5 8.5l3 3 6-7" />
          </svg>
          {text(r)}
        </li>
      ))}
    </ul>
  );
}
