"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { DashboardHeader } from "@/components/app/DashboardHeader";
import { FounderView } from "@/components/app/FounderView";
import { InvestorView } from "@/components/app/InvestorView";
import { DemoBanner } from "@/components/DemoBanner";
import { Header } from "@/components/Header";
import { MemberDetails } from "@/components/map/MemberDetails";
import { Cursor } from "@/components/tour/Cursor";
import { DiasporaScene, EndScene, HomeScene, TourMapPanel } from "@/components/tour/TourScenes";
import { useDirectory } from "@/lib/directory";
import { useI18n } from "@/lib/i18n";
import { frameAt, STEP_DURATIONS } from "@/lib/tour-script";
import type { Directory } from "@/types";

const MapView = dynamic(() => import("@/components/map/MapView"), { ssr: false, loading: () => <div className="h-full w-full bg-surface" /> });

const LAST = STEP_DURATIONS.length - 1;
const noop = () => {};

/** A clock that only runs while playing. Re-renders ~30 times a second. */
function useTourClock() {
  const [step, setStep] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const ref = useRef({ step: 0, elapsed: 0 });

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    let lastPaint = 0;
    const tick = (now: number) => {
      const s = ref.current;
      s.elapsed += now - last;
      last = now;
      if (s.elapsed >= STEP_DURATIONS[s.step]) {
        if (s.step === LAST) {
          s.elapsed = STEP_DURATIONS[LAST];
          setElapsed(s.elapsed);
          setPlaying(false);
          return;
        }
        s.step += 1;
        s.elapsed = 0;
        setStep(s.step);
      }
      if (now - lastPaint > 33) {
        lastPaint = now;
        setElapsed(s.elapsed);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const go = useCallback((n: number) => {
    const s = Math.max(0, Math.min(LAST, n));
    ref.current = { step: s, elapsed: 0 };
    setStep(s);
    setElapsed(0);
  }, []);

  return {
    step,
    elapsed,
    playing,
    toggle: () => {
      if (!playing && ref.current.step === LAST && ref.current.elapsed >= STEP_DURATIONS[LAST]) go(0);
      setPlaying((p) => !p);
    },
    next: () => go(ref.current.step + 1),
    prev: () => go(ref.current.step - 1),
    restart: () => {
      go(0);
      setPlaying(true);
    },
    play: () => setPlaying(true),
  };
}

export function TourPlayer({ directory }: { directory: Directory }) {
  const { t, list } = useI18n();
  const reduce = !!useReducedMotion();
  const clock = useTourClock();
  const { step, elapsed } = clock;
  const frame = frameAt(step, elapsed, t("app.introSampleNote"), reduce);
  const captions = list("tour.captions");
  const { allPublic } = useDirectory();
  const selected = frame.selectedMember ? allPublic.find((m) => m.id === frame.selectedMember) : undefined;

  // Start on its own after a beat, so a screen recording can begin on a clean frame.
  useEffect(() => {
    const id = setTimeout(clock.play, 1200);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === " ") {
        e.preventDefault();
        clock.toggle();
      } else if (e.key === "ArrowRight") clock.next();
      else if (e.key === "ArrowLeft") clock.prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <DemoBanner active={frame.demoActive} />
      <Header demoActive={frame.demoActive} onTryDemo={noop} />

      <div className="relative flex-1 overflow-hidden">
        {/* The map stays mounted for the whole tour so its tiles are ready before the map steps. */}
        <motion.div
          className="absolute inset-0 pb-28"
          initial={false}
          animate={{ opacity: frame.scene === "map" ? 1 : 0 }}
          transition={{ duration: 0.45 }}
          style={{ pointerEvents: frame.scene === "map" ? "auto" : "none" }}
          aria-hidden={frame.scene !== "map"}
        >
          <MapView
            className="h-full w-full"
            layers={{ members: true, lines: true, deals: true, gap: frame.gap }}
            lineProgress={frame.lineProgress}
            focus={frame.focus}
            selected={frame.selectedMember ? { kind: "member", id: frame.selectedMember } : null}
          />
          {frame.scene === "map" && <TourMapPanel gap={frame.gap} />}
          <AnimatePresence>
            {selected && frame.scene === "map" && (
              <motion.aside
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24 }}
                className="absolute right-4 top-4 z-20 w-[22rem] rounded-2xl border border-line bg-surface p-5 shadow-xl"
              >
                <MemberDetails member={selected} />
              </motion.aside>
            )}
          </AnimatePresence>
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.div
            key={frame.scene}
            className={`absolute inset-0 overflow-y-auto pb-28 ${frame.scene === "map" ? "pointer-events-none" : "bg-paper"}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
          >
            {frame.scene === "home" && <HomeScene />}

            {frame.scene === "dashboard" && (
              <div className="mx-auto max-w-6xl px-6 py-8">
                <DashboardHeader directory={directory} view={frame.view} onView={noop} />
                <div className="mt-8">
                  {frame.view === "founder" ? (
                    <FounderView
                      directory={directory}
                      state={frame.founder}
                      showMatches={frame.showMatches}
                      showDiaspora={false}
                      scripted
                      onToggle={noop}
                      onRequest={noop}
                      onNote={noop}
                      onSend={noop}
                      onCancel={noop}
                    />
                  ) : (
                    <InvestorView directory={directory} lit={frame.investorLit} />
                  )}
                </div>
              </div>
            )}

            {frame.scene === "diaspora" && <DiasporaScene directory={directory} />}
            {frame.scene === "end" && <EndScene />}
          </motion.div>
        </AnimatePresence>
      </div>

      <Cursor target={frame.cursorTarget} clickKey={frame.lastClick == null ? null : step * 100000 + frame.lastClick} reduce={reduce} />

      {/* Caption bar */}
      <div className="fixed inset-x-0 bottom-0 z-[60] border-t border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:gap-6">
          <div className="min-h-[3rem] flex-1">
            <AnimatePresence mode="wait">
              <motion.p
                key={`${step}-${captions[step]}`}
                initial={{ opacity: 0, y: reduce ? 0 : 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="font-serif text-xl leading-snug sm:text-2xl"
                aria-live="polite"
              >
                {captions[step]}
              </motion.p>
            </AnimatePresence>
            <div className="mt-2 flex gap-1" aria-hidden>
              {STEP_DURATIONS.map((d, i) => (
                <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-line">
                  <span
                    className="block h-full bg-green"
                    style={{ width: i < step ? "100%" : i > step ? "0%" : `${Math.min(100, (elapsed / d) * 100)}%` }}
                  />
                </span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-1">
            <span className="mr-2 text-xs text-muted">{t("tour.step", { n: step + 1, total: STEP_DURATIONS.length })}</span>
            {[
              [t("tour.previous"), clock.prev, "M12 5l-5 5 5 5"],
              [clock.playing ? t("tour.pause") : t("tour.play"), clock.toggle, clock.playing ? "M7 5v10M13 5v10" : "M7 5l8 5-8 5z"],
              [t("tour.next"), clock.next, "M8 5l5 5-5 5"],
              [t("tour.restart"), clock.restart, "M4 10a6 6 0 1 0 2-4.5M4 4v3h3"],
            ].map(([label, fn, d]) => (
              <button
                key={label as string}
                type="button"
                onClick={fn as () => void}
                aria-label={label as string}
                title={label as string}
                className="rounded-full p-2 text-ink transition-colors hover:bg-surface"
              >
                <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
                  <path d={d as string} />
                </svg>
              </button>
            ))}
          </div>
        </div>
        <p className="hidden pb-2 text-center text-[10px] text-muted sm:block">{t("tour.keys")}</p>
      </div>
    </div>
  );
}
