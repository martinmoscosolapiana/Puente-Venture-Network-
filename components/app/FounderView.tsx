"use client";

import { AnimatePresence } from "framer-motion";
import { useMemo } from "react";
import { SampleTag } from "@/components/SampleTag";
import { Disclaimer, VerifiedBadge } from "@/components/Trust";
import { DEMO_FOUNDER_STARTUP_ID } from "@/lib/demo";
import { memberViewById, useDirectory } from "@/lib/directory";
import { useI18n } from "@/lib/i18n";
import { matchesForStartup } from "@/lib/matching";
import type { Directory } from "@/types";
import { DiasporaCard } from "./DiasporaCard";
import { IntroModal } from "./IntroModal";
import { IntroTimeline, type IntroStatus } from "./IntroTimeline";
import { MatchList } from "./MatchList";

export const demoStartupOf = (d: Directory) => d.startups.find((s) => s.id === DEMO_FOUNDER_STARTUP_ID)!;

export interface FounderState {
  expandedId: string | null;
  modalFor: string | null;
  note: string;
  /** Intro requests and their status, by member id. */
  requests: Record<string, IntroStatus>;
}

interface FounderViewProps {
  directory: Directory;
  state: FounderState;
  onToggle: (id: string) => void;
  onRequest: (id: string) => void;
  onNote: (s: string) => void;
  onSend: () => void;
  onCancel: () => void;
  /** The tour types the note itself. */
  scripted?: boolean;
  showDiaspora?: boolean;
  /** The tour holds the matches back until its matching step. */
  showMatches?: boolean;
}

export function FounderView({ directory, state, onToggle, onRequest, onNote, onSend, onCancel, scripted, showDiaspora = true, showMatches = true }: FounderViewProps) {
  const { t, pick } = useI18n();
  const { members } = useDirectory();
  const startup = demoStartupOf(directory);
  const matches = useMemo(() => matchesForStartup(startup, directory.investors), [startup, directory]);
  const modalMember = state.modalFor ? memberViewById(members ?? directory, state.modalFor) : undefined;
  const requestIds = Object.keys(state.requests);
  const diaspora = directory.investors.filter((i) => i.diaspora);

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <section>
          <h2 className="text-2xl font-semibold">{t("app.matchesTitle")}</h2>
          <p className="mt-1 text-muted">{t("app.matchesLede", { company: startup.name })}</p>
          <div className="mt-5 min-h-[12rem]">
            {showMatches && <MatchList matches={matches} expandedId={state.expandedId} onToggle={onToggle} onRequest={onRequest} requested={requestIds} />}
          </div>
          <p className="mt-3 text-xs text-muted">{t("app.scoringNote")}</p>
        </section>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-2xl border border-line bg-surface p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold">{startup.name}</p>
              <SampleTag />
            </div>
            <p className="mt-1 text-sm text-muted">{pick(startup.description)}</p>
            <p className="mt-2 text-xs text-muted">
              {t(`sectors.${startup.sector}`)} · {t(`stages.${startup.stage}`)} · {startup.city}
            </p>
            <VerifiedBadge verifiedAt={startup.verifiedAt} className="mt-2" />
          </div>
          {requestIds.map((id) => (
            <IntroTimeline key={id} name={memberViewById(directory, id)?.name ?? id} status={state.requests[id]} />
          ))}
        </aside>
      </div>

      {showDiaspora && (
        <section className="mt-12">
          <h2 className="text-2xl font-semibold">{t("app.diasporaTitle")}</h2>
          <p className="mt-1 text-muted">{t("app.diasporaLede")}</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {diaspora.map((d) => (
              <DiasporaCard key={d.id} member={d} />
            ))}
          </div>
          <Disclaimer className="mt-4" />
        </section>
      )}

      <AnimatePresence>
        {modalMember && (
          <IntroModal name={modalMember.name} note={state.note} onNote={onNote} onSend={onSend} onCancel={onCancel} readOnly={scripted} />
        )}
      </AnimatePresence>
    </>
  );
}
