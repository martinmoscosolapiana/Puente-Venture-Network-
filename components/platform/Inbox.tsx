"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { StartupLogo } from "@/components/brand/Brand";
import { SampleTag } from "@/components/SampleTag";
import { useDemoStore } from "@/lib/demo-store";
import { useI18n } from "@/lib/i18n";
import type { Conversation } from "@/lib/sample-data";
import { InvestorAvatar } from "./InvestorCard";
import { useInvestors, useStartups } from "./useEntities";

const when = (at: string, locale: "en" | "es") =>
  new Date(`${at}:00Z`).toLocaleDateString(locale === "es" ? "es-CO" : "en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** Conversations for whoever the demo user is: startups (as an investor) or investors (as a founder). */
export function Inbox() {
  const { t, locale } = useI18n();
  const store = useDemoStore();
  const startups = useStartups();
  const investors = useInvestors();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [draft, setDraft] = useState("");
  const me = store.role;
  const convs = store.myConversations;
  const selectedId = params.get("c") ?? null;
  const selected = convs.find((c) => c.id === selectedId) ?? null;

  useEffect(() => {
    if (selected?.unreadFor.includes(me)) store.markRead(selected.id);
  }, [selected, me, store]);

  const other = (c: Conversation) =>
    me === "investor" ? { kind: "startup" as const, s: startups.find((x) => x.id === c.startupId) } : { kind: "investor" as const, i: investors.find((x) => x.id === c.investorId) };
  const otherName = (c: Conversation) => {
    const o = other(c);
    return (o.kind === "startup" ? o.s?.name : o.i?.name) ?? "";
  };
  const avatar = (c: Conversation, size = 40) => {
    const o = other(c);
    if (o.kind === "startup" && o.s) return <StartupLogo name={o.s.name} brand={o.s.brand} size={size} />;
    if (o.kind === "investor" && o.i) return <InvestorAvatar inv={o.i} size={size} />;
    return null;
  };
  const profileHref = (c: Conversation) => (me === "investor" ? `/app/investor/startups/${c.startupId}` : `/app/startup/investors/${c.investorId}`);
  const select = (id: string | null) => router.replace(id ? `${pathname}?c=${id}` : pathname, { scroll: false });

  return (
    <div className="grid min-h-[32rem] overflow-hidden rounded-3xl border border-line bg-surface md:grid-cols-[20rem_1fr]">
      <ul className={`divide-y divide-line border-line md:border-r ${selected ? "hidden md:block" : ""}`} data-demo="inbox-list">
        {convs.length === 0 && <li className="p-6 text-sm text-muted">{t("platform.inboxEmpty")}</li>}
        {convs.map((c) => {
          const last = c.messages[c.messages.length - 1];
          const unread = c.unreadFor.includes(me);
          const pendingForMe = c.intro?.status === "pending" && c.intro.from !== me;
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => select(c.id)}
                aria-current={selected?.id === c.id}
                className={`flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-paper ${selected?.id === c.id ? "bg-paper" : ""}`}
              >
                {avatar(c)}
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className={`truncate text-sm ${unread ? "font-semibold" : "font-medium"}`}>{otherName(c)}</span>
                    <span className="ml-auto shrink-0 text-[11px] text-muted">{when(last.at, locale)}</span>
                  </span>
                  <span className={`mt-0.5 line-clamp-2 text-xs ${unread ? "text-ink" : "text-muted"}`}>{last.text}</span>
                  <span className="mt-1 flex gap-1.5">
                    {unread && <span className="rounded-full bg-achiote px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">{t("platform.new")}</span>}
                    {pendingForMe && <span className="rounded-full bg-maiz px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#1b1a17]">{t("platform.introRequest")}</span>}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <section className={`flex flex-col ${selected ? "" : "hidden md:flex"}`}>
        {!selected ? (
          <p className="m-auto p-8 text-sm text-muted">{t("platform.pickConversation")}</p>
        ) : (
          <>
            <header className="flex items-center gap-3 border-b border-line p-4">
              <button type="button" onClick={() => select(null)} className="rounded-md p-1 text-muted md:hidden" aria-label={t("common.back")}>
                <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 5l-5 5 5 5" /></svg>
              </button>
              {avatar(selected, 36)}
              <div className="min-w-0 flex-1">
                <Link href={profileHref(selected)} className="font-semibold hover:underline">{otherName(selected)}</Link>
                <p className="text-xs text-muted">{t("platform.viewProfile")}</p>
              </div>
              <SampleTag />
            </header>

            {selected.intro && (
              <div className="border-b border-line bg-paper px-4 py-3 text-sm" data-demo="intro-actions">
                {selected.intro.status === "pending" && selected.intro.from !== me ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-medium">{t("platform.introAsk", { name: otherName(selected) })}</span>
                    <span className="ml-auto flex gap-2">
                      <button type="button" data-demo="intro-accept" onClick={() => store.setIntro(selected.id, "accepted")} className="rounded-full bg-green px-4 py-1.5 font-medium text-paper">{t("platform.accept")}</button>
                      <button type="button" onClick={() => store.setIntro(selected.id, "declined")} className="rounded-full border border-line px-4 py-1.5">{t("platform.decline")}</button>
                    </span>
                  </div>
                ) : (
                  <p className={selected.intro.status === "accepted" ? "font-medium text-green" : selected.intro.status === "declined" ? "text-muted" : "text-muted"}>
                    {t(`platform.introStatus.${selected.intro.status}`)}
                  </p>
                )}
              </div>
            )}

            <ol className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
              {selected.messages.map((msg, i) => {
                const mine = msg.from === me;
                return (
                  <li key={i} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${mine ? "rounded-br-sm bg-ink text-paper" : "rounded-bl-sm bg-paper"}`} lang={msg.lang || undefined}>
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                      <p className={`mt-1 text-[10px] ${mine ? "text-paper/60" : "text-muted"}`}>{when(msg.at, locale)}</p>
                    </div>
                  </li>
                );
              })}
            </ol>

            <form
              className="flex gap-2 border-t border-line p-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (!draft.trim()) return;
                store.send(selected.id, draft.trim());
                setDraft("");
              }}
            >
              <label className="sr-only" htmlFor="reply">{t("platform.reply")}</label>
              <input id="reply" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t("platform.reply")} className="min-w-0 flex-1 rounded-full border border-line bg-paper px-4 py-2 text-sm" />
              <button type="submit" className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper disabled:opacity-40" disabled={!draft.trim()}>
                {t("platform.send")}
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
