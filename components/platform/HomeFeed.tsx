"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { StartupLogo } from "@/components/brand/Brand";
import { SampleTag } from "@/components/SampleTag";
import { Disclaimer } from "@/components/Trust";
import { DEMO_FOUNDER_STARTUP_ID, DEMO_INVESTOR_ID } from "@/lib/demo-ids";
import { useDemoStore, type Role } from "@/lib/demo-store";
import { daysUntil, FILTER_KINDS, programmes, useFeed } from "@/lib/feed";
import { formatDealDate } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { matchesForStartup, startupsForInvestor } from "@/lib/matching";
import { demoInvestors, demoStartups, investorById, startupById } from "@/lib/sample-data";
import type { FeedFilter, FeedItem, FeedKind } from "@/types";
import { InvestorAvatar } from "./InvestorCard";

const FILTERS: FeedFilter[] = ["all", "rounds", "deadlines", "members", "events"];

const ICON: Record<FeedKind, { path: string; tone: string }> = {
  memberRound: { path: "M4 14l4-4 3 3 5-6M12 7h4v4", tone: "bg-green-soft text-green" },
  deal: { path: "M4 6h12v9H4zM4 9h12M7 12h3", tone: "bg-paper text-ink" },
  deadline: { path: "M10 4v6l4 2M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14z", tone: "bg-maiz/30 text-[#1b1a17]" },
  newMember: { path: "M10 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 17c.6-3 3-4.5 6-4.5s5.4 1.5 6 4.5M15 6h4M17 4v4", tone: "bg-caribe/15 text-caribe" },
  event: { path: "M4 6h12v10H4zM4 9h12M7 4v3M13 4v3", tone: "bg-clay-soft text-clay" },
};

export function FeedIcon({ kind }: { kind: FeedKind }) {
  return (
    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${ICON[kind].tone}`} aria-hidden>
      <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d={ICON[kind].path} />
      </svg>
    </span>
  );
}

export function feedDate(item: FeedItem, locale: "en" | "es") {
  return formatDealDate(item.date, locale);
}

/** One feed card: icon, title, one line of detail, date and a link. */
export function FeedCard({ item }: { item: FeedItem }) {
  const { t, locale } = useI18n();
  const inner = (
    <>
      <FeedIcon kind={item.kind} />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="font-semibold leading-snug">{item.title}</span>
          {item.sample && <SampleTag short />}
          {item.planned && <span className="rounded-full border border-dashed border-clay px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-clay">{t("common.planned")}</span>}
        </span>
        <span className="mt-0.5 block truncate text-sm text-muted">{item.detail}</span>
        <span className="mt-1 flex items-center gap-2 text-xs text-muted">
          <span>{feedDate(item, locale)}</span>
          <span aria-hidden>·</span>
          <span className="font-medium text-caribe">{item.kind === "deal" ? t("feed.source") : t(`feed.link.${item.kind}`)} {item.external ? "↗" : "→"}</span>
        </span>
      </span>
    </>
  );
  const cls = "flex gap-3 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-ink/25";
  return item.external ? (
    <a href={item.href} target="_blank" rel="noreferrer" className={cls}>{inner}</a>
  ) : (
    <Link href={item.href} className={cls}>{inner}</Link>
  );
}

/** The feed with its filter chips. Controlled when `filter` is passed (the tour), otherwise local. */
export function HomeFeed({ filter: controlled, onFilter }: { filter?: FeedFilter; onFilter?: (f: FeedFilter) => void }) {
  const { t } = useI18n();
  const items = useFeed();
  const [local, setLocal] = useState<FeedFilter>("all");
  const filter = controlled ?? local;
  const shown = useMemo(() => (FILTER_KINDS[filter] ? items.filter((i) => FILTER_KINDS[filter]!.includes(i.kind)) : items), [items, filter]);

  return (
    <section aria-labelledby="feed-title">
      <h2 id="feed-title" className="sr-only">{t("feed.title")}</h2>
      <div className="flex flex-wrap gap-2" role="tablist" data-tour="feed-filters">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            role="tab"
            aria-selected={filter === f}
            data-tour={`feed-filter-${f}`}
            onClick={() => (onFilter ? onFilter(f) : setLocal(f))}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${filter === f ? "bg-ink text-paper" : "border border-line bg-surface text-muted hover:text-ink"}`}
          >
            {t(`feed.filters.${f}`)}
          </button>
        ))}
      </div>
      <ul className="mt-4 space-y-3" data-tour="feed-list">
        {shown.map((i) => (
          <li key={i.id}>
            <FeedCard item={i} />
          </li>
        ))}
        {shown.length === 0 && <li className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-muted">{t(filter === "rounds" ? "feed.emptyRounds" : "feed.empty")}</li>}
      </ul>
      {filter === "rounds" && <p className="mt-3 text-xs text-muted">{t("feed.dealsNote")}</p>}
      {programmes.sample && filter === "deadlines" && <p className="mt-3 text-xs text-muted">{t("feed.sampleDeadlinesNote")}</p>}
    </section>
  );
}

function useNow(everyMs = 60_000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), everyMs);
    return () => clearInterval(id);
  }, [everyMs]);
  return now;
}

/** Right column: deadline countdown, top 3 matches, intro requests. */
export function HomeSidebar({ role }: { role: Role }) {
  const { t, locale } = useI18n();
  const store = useDemoStore();
  const now = useNow();

  const deadlines = programmes.list
    .map((p) => ({ p, days: daysUntil(p.deadline, now) }))
    .filter((x) => x.days >= 0)
    .sort((a, b) => a.days - b.days)
    .slice(0, 3);

  const startup = startupById(DEMO_FOUNDER_STARTUP_ID)!;
  const top =
    role === "startup"
      ? matchesForStartup(startup, demoInvestors).slice(0, 3).map((m) => ({ id: m.member.id, name: m.member.name, score: m.score, href: `/app/startup/investors/${m.member.id}`, avatar: <InvestorAvatar inv={m.member} size={32} /> }))
      : startupsForInvestor(investorById(DEMO_INVESTOR_ID)!, demoStartups).slice(0, 3).map((x) => ({ id: x.startup.id, name: x.startup.name, score: x.score, href: `/app/investor/startups/${x.startup.id}`, avatar: <StartupLogo name={x.startup.name} brand={x.startup.brand} size={32} /> }));

  const intros = store.conversations.filter((c) => c.intro && (role === "startup" ? c.startupId === store.startupId : c.investorId === store.investorId));
  const box = "rounded-3xl border border-line bg-surface p-4";

  return (
    <aside className="space-y-4">
      <section className={box} aria-labelledby="deadlines-title" data-tour="home-deadlines">
        <h2 id="deadlines-title" className="font-semibold">{t("feed.upcoming")}</h2>
        <ul className="mt-3 space-y-2.5">
          {deadlines.map(({ p, days }) => {
            const d = Math.floor(days);
            const h = Math.floor((days - d) * 24);
            return (
              <li key={p.name} className="flex items-center justify-between gap-3">
                <span className="min-w-0">
                  <a href={p.url} target="_blank" rel="noreferrer" className="block truncate text-sm font-medium hover:underline">{p.name}</a>
                  <span className="text-xs text-muted">{formatDealDate(p.deadline, locale)}</span>
                </span>
                <span className="shrink-0 rounded-xl bg-maiz/25 px-2.5 py-1 text-right font-serif text-sm font-semibold tabular-nums" aria-label={t("feed.daysLeft", { d, h })}>
                  {d}<span className="text-xs font-sans font-normal"> {t("feed.d")}</span> {h}<span className="text-xs font-sans font-normal"> {t("feed.h")}</span>
                </span>
              </li>
            );
          })}
          {deadlines.length === 0 && <li className="text-sm text-muted">{t("feed.noDeadlines")}</li>}
        </ul>
        {programmes.sample && <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted"><SampleTag short /> {t("feed.samplePrograms")}</p>}
      </section>

      <section className={box} aria-labelledby="top-title" data-tour="home-top">
        <h2 id="top-title" className="font-semibold">{t("feed.topMatches")}</h2>
        <ol className="mt-3 space-y-2">
          {top.map((m) => (
            <li key={m.id}>
              <Link href={m.href} className="flex items-center gap-3 rounded-xl p-1 hover:bg-paper">
                {m.avatar}
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{m.name}</span>
                <span className="rounded-full bg-green-soft px-2 py-0.5 text-xs font-semibold text-green">{m.score}</span>
              </Link>
            </li>
          ))}
        </ol>
        <Link href={role === "startup" ? "/app/startup/investors" : "/app/investor?view=feed"} className="mt-3 inline-block text-sm font-medium text-caribe">
          {t("feed.seeMatches")} →
        </Link>
      </section>

      <section className={box} aria-labelledby="intros-title">
        <h2 id="intros-title" className="font-semibold">{t("feed.intros")}</h2>
        <ul className="mt-3 space-y-2">
          {intros.map((c) => {
            const other = role === "startup" ? investorById(c.investorId)?.name : startupById(c.startupId)?.name;
            const st = c.intro!.status;
            return (
              <li key={c.id} className="flex items-center justify-between gap-2 text-sm">
                <span className="truncate">{other}</span>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${st === "accepted" ? "bg-green-soft text-green" : st === "declined" ? "bg-paper text-muted" : "bg-maiz/25"}`}>
                  {t(`feed.introStatus.${st}`)}
                </span>
              </li>
            );
          })}
          {intros.length === 0 && <li className="text-sm text-muted">{t("feed.noIntros")}</li>}
        </ul>
      </section>
      <Disclaimer />
    </aside>
  );
}
