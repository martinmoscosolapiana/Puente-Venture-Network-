"use client";

import { useMemo } from "react";
import programmesJson from "@/data/programmes.json";
import feedJson from "@/data/samples/feed.sample.json";
import sampleProgrammesJson from "@/data/samples/programmes.sample.json";
import type { Bilingual, FeedFilter, FeedItem, FeedKind, Programme } from "@/types";
import { verifiedDeals } from "./data";
import { compactUSD, formatDealDate } from "./format";
import { useI18n } from "./i18n";
import { demoStartups, startupById } from "./sample-data";

/*
 * The Home feed. Honesty rules live here:
 *  - rounds raised by members: sample members only, tagged "Sample";
 *  - recent rounds in Colombia: verified deals from deals.json only, with their source;
 *  - deadlines: verified entries in data/programmes.json; until there are any, fictional sample programmes, tagged;
 *  - new members: sample startups, with their verified date;
 *  - events: the two planned events, marked "Planned".
 */

const realProgrammes = (programmesJson as Programme[]).filter((p) => p.status === "verified");
/** Real programmes once you add verified ones; fictional samples until then. */
export const programmes: { list: Programme[]; sample: boolean } = realProgrammes.length
  ? { list: realProgrammes, sample: false }
  : { list: sampleProgrammesJson.programmes as Programme[], sample: true };

const memberRounds = feedJson.memberRounds as { id: string; memberId: string; date: string; amountUSD: number; round: Bilingual }[];

export const FILTER_KINDS: Record<FeedFilter, FeedKind[] | null> = {
  all: null,
  rounds: ["memberRound", "deal"],
  deadlines: ["deadline"],
  members: ["newMember"],
  events: ["event"],
};

const today = () => new Date().toISOString().slice(0, 10);

export function useFeed(): FeedItem[] {
  const { t, pick, locale } = useI18n();
  return useMemo(() => {
    const items: FeedItem[] = [];

    for (const r of memberRounds) {
      const s = startupById(r.memberId);
      if (!s) continue;
      items.push({
        id: r.id,
        kind: "memberRound",
        title: t("feed.memberRound", { name: s.name, amount: `US$${compactUSD(r.amountUSD, locale)}`, round: pick(r.round) }),
        detail: `${t(`sectors.${s.sector}`)} · ${s.city}`,
        date: r.date,
        href: `/app/investor/startups/${s.id}`,
        sample: true,
      });
    }

    for (const d of verifiedDeals) {
      items.push({
        id: `deal-${d.id}`,
        kind: "deal",
        title: `${d.startup} · ${d.roundType ?? ""}${d.amountUSD ? ` · US$${compactUSD(d.amountUSD, locale)}` : ""}`,
        detail: [d.city, d.leadInvestors.join(", ")].filter(Boolean).join(" · "),
        date: d.date ?? "",
        href: d.sourceUrl!,
        external: true,
        sample: false,
      });
    }

    for (const p of programmes.list) {
      if (p.deadline < today()) continue;
      items.push({
        id: `deadline-${p.name}`,
        kind: "deadline",
        title: t("feed.deadline", { name: p.name }),
        detail: t(`feed.programmeTypes.${p.type}`),
        date: p.deadline,
        href: p.url,
        external: true,
        sample: programmes.sample,
      });
    }

    for (const s of [...demoStartups].filter((x) => x.verifiedAt).sort((a, b) => b.verifiedAt!.localeCompare(a.verifiedAt!)).slice(0, 4)) {
      items.push({
        id: `member-${s.id}`,
        kind: "newMember",
        title: t("feed.newMember", { name: s.name }),
        detail: `${s.city} · ${t(`sectors.${s.sector}`)} · ${t("trust.verified", { when: formatDealDate(s.verifiedAt!.slice(0, 7), locale) })}`,
        date: s.verifiedAt!,
        href: `/app/investor/startups/${s.id}`,
        sample: true,
      });
    }

    for (const [key, date] of [["medellin", "2026-12"], ["london", "2027"]] as const) {
      items.push({ id: `event-${key}`, kind: "event", title: t(`events.${key}Title`), detail: t(`events.${key}Body`), date, href: "/events", sample: false, planned: true });
    }

    // Upcoming deadlines and events first (soonest first), then news (newest first).
    const now = today();
    const upcoming = items.filter((i) => i.date >= now).sort((a, b) => a.date.localeCompare(b.date));
    const past = items.filter((i) => i.date < now).sort((a, b) => b.date.localeCompare(a.date));
    return [...upcoming, ...past];
  }, [t, pick, locale]);
}

export function daysUntil(date: string, now = new Date()) {
  return (new Date(`${date}T23:59:59`).getTime() - now.getTime()) / 86_400_000;
}
