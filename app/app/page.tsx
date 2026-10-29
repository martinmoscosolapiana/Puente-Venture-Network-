"use client";

import { useEffect, useRef, useState } from "react";
import { DashboardHeader } from "@/components/app/DashboardHeader";
import { FounderView, type FounderState } from "@/components/app/FounderView";
import { InvestorView } from "@/components/app/InvestorView";
import type { IntroStatus } from "@/components/app/IntroTimeline";
import { Topography } from "@/components/Topography";
import { useDemo } from "@/lib/demo";
import { useDirectory } from "@/lib/directory";
import { useI18n } from "@/lib/i18n";

const INITIAL: FounderState = { expandedId: null, modalFor: null, note: "", requests: {} };

export default function AppPage() {
  const demo = useDemo();
  const { t } = useI18n();
  const { members: directory } = useDirectory();
  const [state, setState] = useState<FounderState>(INITIAL);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  if (!demo.active) {
    return (
      <section className="relative overflow-hidden">
        <Topography />
        <div className="relative mx-auto max-w-xl px-4 py-24 text-center">
          <h1 className="text-4xl font-semibold">{t("app.notLoggedTitle")}</h1>
          <p className="mt-3 text-muted">{t("app.notLoggedBody")}</p>
          <button type="button" onClick={() => demo.start("founder")} className="mt-8 rounded-full bg-ink px-6 py-3 font-medium text-paper">
            {t("app.start")}
          </button>
        </div>
      </section>
    );
  }

  if (!directory) {
    return <p className="mx-auto max-w-6xl px-4 py-16 text-muted">{t("app.loading")}</p>;
  }

  const send = () => {
    const id = state.modalFor;
    if (!id) return;
    setState((s) => ({ ...s, modalFor: null, note: "", requests: { ...s.requests, [id]: 0 } }));
    // Simulated replies, labelled as simulated in the timeline.
    const advance = (status: IntroStatus, ms: number) =>
      timers.current.push(setTimeout(() => setState((s) => ({ ...s, requests: { ...s.requests, [id]: status } })), ms));
    advance(1, 2500);
    advance(2, 5500);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
      <DashboardHeader directory={directory} view={demo.view} onView={demo.setView} />
      <div className="mt-8">
        {demo.view === "founder" ? (
          <FounderView
            directory={directory}
            state={state}
            onToggle={(id) => setState((s) => ({ ...s, expandedId: s.expandedId === id ? null : id }))}
            onRequest={(id) => setState((s) => ({ ...s, modalFor: id, note: "" }))}
            onNote={(note) => setState((s) => ({ ...s, note }))}
            onSend={send}
            onCancel={() => setState((s) => ({ ...s, modalFor: null }))}
          />
        ) : (
          <InvestorView directory={directory} />
        )}
      </div>
    </div>
  );
}
