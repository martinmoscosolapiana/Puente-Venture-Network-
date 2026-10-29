"use client";

import { AnimatePresence, motion } from "framer-motion";
import { SampleTag } from "@/components/SampleTag";
import { Disclaimer, VerifiedBadge } from "@/components/Trust";
import { useI18n } from "@/lib/i18n";
import type { Match } from "@/types";
import { ReasonList } from "./Reason";

interface MatchListProps {
  matches: Match[];
  expandedId: string | null;
  onToggle: (id: string) => void;
  onRequest: (id: string) => void;
  requested: string[];
}

function subtitle(m: Match["member"], t: (k: string) => string) {
  if (m.diaspora && m.homeCity) return `${m.city} · ${t("fields.from")} ${m.homeCity}`;
  return `${t(`investorKinds.${m.kind}`)} · ${m.city}`;
}

export function MatchList({ matches, expandedId, onToggle, onRequest, requested }: MatchListProps) {
  const { t } = useI18n();
  return (
    <ol className="space-y-3">
      {matches.map((match, i) => {
        const m = match.member;
        const open = expandedId === m.id;
        const isRequested = requested.includes(m.id);
        return (
          <motion.li
            key={m.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.35 }}
            className={`rounded-2xl border bg-surface transition-colors ${open ? "border-green" : "border-line"}`}
            data-tour={`match-${m.id}`}
          >
            <button type="button" onClick={() => onToggle(m.id)} className="flex w-full items-center gap-4 p-4 text-left" aria-expanded={open}>
              <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-green-soft text-green">
                <span className="font-serif text-xl font-semibold leading-none">{match.score}</span>
                <span className="text-[9px] uppercase tracking-wider">{t("app.matchScore")}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{m.name}</span>
                  <SampleTag />
                  <VerifiedBadge verifiedAt={m.verifiedAt} />
                </div>
                <p className="truncate text-sm text-muted">{subtitle(m, t)}</p>
              </div>
              <span className="hidden text-xs text-muted sm:block">{open ? t("app.hideReasons") : t("app.showReasons")}</span>
              <svg viewBox="0 0 20 20" className={`h-4 w-4 shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                <path d="M5 8l5 5 5-5" />
              </svg>
            </button>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="border-t border-line px-4 pb-4 pt-3" data-tour={`reasons-${m.id}`}>
                    <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted">{t("app.whyMatch")}</p>
                    <ReasonList reasons={match.reasons} />
                    <button
                      type="button"
                      disabled={isRequested}
                      onClick={() => onRequest(m.id)}
                      data-tour={`request-${m.id}`}
                      className="mt-4 rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper transition-opacity hover:opacity-90 disabled:bg-green-soft disabled:text-green"
                    >
                      {isRequested ? `✓ ${t("app.introRequested")}` : t("app.requestIntro")}
                    </button>
                    <Disclaimer className="mt-3" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.li>
        );
      })}
    </ol>
  );
}
