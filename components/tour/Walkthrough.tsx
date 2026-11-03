"use client";

import { animate, AnimatePresence, motion, useReducedMotion } from "framer-motion";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DiasporaCard } from "@/components/app/DiasporaCard";
import { IntroModal } from "@/components/app/IntroModal";
import { IntroTimeline } from "@/components/app/IntroTimeline";
import { InvestorView } from "@/components/app/InvestorView";
import { ReasonList } from "@/components/app/Reason";
import { DEMO_BANNER_TEXT } from "@/components/DemoBanner";
import { Header } from "@/components/Header";
import { Logo } from "@/components/Logo";
import { MapLegend } from "@/components/map/MapLegend";
import { MemberDetails } from "@/components/map/MemberDetails";
import { HomeFeed, HomeSidebar } from "@/components/platform/HomeFeed";
import { InvestorAvatar } from "@/components/platform/InvestorCard";
import { SampleTag } from "@/components/SampleTag";
import { StatBlock } from "@/components/StatBlock";
import { Topography } from "@/components/Topography";
import { VerifiedBadge } from "@/components/Trust";
import { WalkCursor, type CursorHandle } from "@/components/tour/WalkCursor";
import { useDemo } from "@/lib/demo";
import { DEMO_FOUNDER_STARTUP_ID } from "@/lib/demo-ids";
import { useDemoStore } from "@/lib/demo-store";
import { useDirectory } from "@/lib/directory";
import { useFeed } from "@/lib/feed";
import { useI18n } from "@/lib/i18n";
import { matchesForStartup } from "@/lib/matching";
import { demoDirectory, demoInvestors, startupById } from "@/lib/sample-data";
import { END_STATES, INITIAL, WALK_STEPS, type WalkState } from "@/lib/walkthrough";

const MapView = dynamic(() => import("@/components/map/MapView"), { ssr: false, loading: () => <div className="h-full w-full bg-surface" /> });

const EASE = [0.22, 1, 0.36, 1] as const;
const LAST = WALK_STEPS.length - 1;
const noop = () => {};

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((res) => {
    const id = setTimeout(res, ms);
    signal.addEventListener("abort", () => (clearTimeout(id), res()), { once: true });
  });

/** A layer that stays mounted and crossfades on opacity. Hidden layers are inert, so nothing in them can be focused or targeted. */
function Layer({ on, reduce, className = "", children }: { on: boolean; reduce: boolean; className?: string; children: React.ReactNode }) {
  return (
    <motion.div
      className={`absolute inset-0 ${className}`}
      initial={false}
      animate={{ opacity: on ? 1 : 0 }}
      transition={{ duration: reduce ? 0.15 : 0.35, ease: EASE }}
      style={{ zIndex: on ? 1 : 0 }}
      aria-hidden={!on}
      inert={!on}
    >
      {children}
    </motion.div>
  );
}

/**
 * The guided tour at /tour. One page shell; every "screen" is state. It waits on a start
 * screen, then plays one short cursor sequence per step and stops until Next (→ or space).
 */
export function Walkthrough() {
  const { list, locale } = useI18n();
  const reduce = !!useReducedMotion();
  const router = useRouter();
  const demo = useDemo();
  const store = useDemoStore();
  const [started, setStarted] = useState(false);
  const [ready, setReady] = useState({ map: false, fonts: false });
  const [step, setStep] = useState(0);
  const [s, setS] = useState<WalkState>(INITIAL);
  const cursor = useRef<CursorHandle>(null);
  const run = useRef<AbortController | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  const stepRef = useRef(0);
  const captions = list("walkthrough.captions");

  // Everything is mounted (hidden) behind the start screen, so the map tiles and fonts are in before step 1.
  useEffect(() => {
    document.fonts.ready.then(() => setReady((r) => ({ ...r, fonts: true })));
    // If WebGL is slow or missing, don't hold the tour hostage.
    const id = setTimeout(() => setReady({ map: true, fonts: true }), 8000);
    return () => clearTimeout(id);
  }, []);
  const canStart = ready.map && ready.fonts;

  const play = useCallback(
    async (i: number) => {
      run.current?.abort();
      const ctrl = new AbortController();
      run.current = ctrl;
      const signal = ctrl.signal;
      stepRef.current = i;
      setStep(i);
      setS(i === 0 ? INITIAL : END_STATES[i - 1]);
      const apply = (set?: Partial<WalkState>) => set && !signal.aborted && setS((p) => ({ ...p, ...set }));

      for (const a of WALK_STEPS[i].actions) {
        if (signal.aborted) return;
        if ("wait" in a) await sleep(reduce ? Math.min(a.wait, 150) : a.wait, signal);
        else if ("type" in a) {
          if (reduce) apply({ typed: 1 });
          else
            await new Promise<void>((res) => {
              const c = animate(0, 1, { duration: 1.4, ease: "linear", onUpdate: (v) => !signal.aborted && setS((p) => ({ ...p, typed: v })), onComplete: res });
              signal.addEventListener("abort", () => (c.stop(), res()), { once: true });
            });
          apply({ typed: 1 });
        } else if ("target" in a) {
          const ok = await cursor.current!.goTo(a.target, signal);
          if (signal.aborted) return;
          if (ok && a.click) await cursor.current!.click();
          // A new screen: the cursor's spot means nothing there, so it steps away.
          if (a.set?.scene) cursor.current!.hide();
          apply(a.set);
        } else apply(a.set);
      }
    },
    [reduce],
  );

  const next = useCallback(() => {
    if (!started) return canStart && (setStarted(true), play(0));
    if (stepRef.current < LAST) play(stepRef.current + 1);
  }, [started, canStart, play]);

  const back = useCallback(() => {
    if (!started || stepRef.current === 0) return;
    run.current?.abort();
    cursor.current?.hide();
    const i = stepRef.current - 1;
    stepRef.current = i;
    setStep(i);
    setS(END_STATES[i]);
  }, [started]);

  const restart = () => {
    cursor.current?.hide();
    play(0);
  };
  const exit = useCallback(() => {
    run.current?.abort();
    router.push("/");
  }, [router]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        back();
      } else if (e.key === "Escape") exit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, back, exit]);

  useEffect(() => () => run.current?.abort(), []);
  // Nothing to point at on the end card.
  useEffect(() => {
    if (s.end) cursor.current?.hide();
  }, [s.end]);

  const openApp = async () => {
    store.reset();
    await demo.start("founder");
    router.push("/app");
  };

  const appHeader = s.scene === "app";

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-paper">
      {/* The banner is shown for the whole tour: every member on screen is sample data. */}
      <div className="shrink-0 bg-maiz px-4 py-1.5 text-center text-xs font-semibold text-[#1b1a17]" role="status">
        {DEMO_BANNER_TEXT[locale]}
      </div>

      {/* The stage is a recording: it ignores the pointer. Only the bar below is interactive. */}
      <div className="pointer-events-none relative flex min-h-0 flex-1 flex-col select-none" inert>
        <div className="relative h-[57px] shrink-0">
          <Layer on={!appHeader} reduce={reduce} className="z-10">
            <Header demoActive={false} onTryDemo={noop} />
          </Layer>
          <Layer on={appHeader} reduce={reduce}>
            <TourAppHeader role={s.role} />
          </Layer>
        </div>

        {/* translateZ makes this the containing block for the intro modal's fixed overlay. */}
        <div className="relative min-h-0 flex-1 overflow-hidden [transform:translateZ(0)]">
          <Layer on={s.scene === "home"} reduce={reduce}>
            <HomeScene play={started && s.scene === "home"} />
          </Layer>
          <Layer on={s.scene === "map"} reduce={reduce}>
            <MapScene s={s} reduce={reduce} onReady={() => setReady((r) => ({ ...r, map: true }))} />
          </Layer>
          <Layer on={s.scene === "app"} reduce={reduce}>
            <AppScene s={s} reduce={reduce} />
          </Layer>
          <Layer on={s.end} reduce={reduce} className="z-10">
            <EndCard />
          </Layer>
        </div>
      </div>

      <ControlBar
        barRef={bar}
        started={started}
        step={step}
        caption={captions[step] ?? ""}
        reduce={reduce}
        onNext={next}
        onBack={back}
        onRestart={restart}
        onExit={exit}
        onOpenApp={openApp}
      />

      <WalkCursor ref={cursor} reduce={reduce} bottomInset={() => bar.current?.getBoundingClientRect().top ?? window.innerHeight} />

      <AnimatePresence>
        {!started && <StartScreen ready={canStart} onStart={next} onExit={exit} />}
      </AnimatePresence>
    </div>
  );
}

function StartScreen({ ready, onStart, onExit }: { ready: boolean; onStart: () => void; onExit: () => void }) {
  const { t } = useI18n();
  return (
    <motion.div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-paper/95 px-4 backdrop-blur-sm"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: EASE }}
    >
      <div className="w-full max-w-md text-center">
        <Logo className="mx-auto h-12 w-12 text-green" />
        <h1 className="mt-5 text-4xl font-semibold">{t("walkthrough.title")}</h1>
        <p className="mt-3 text-lg text-muted">{t("walkthrough.lede")}</p>
        <button
          type="button"
          onClick={onStart}
          disabled={!ready}
          autoFocus
          className="mt-8 inline-flex min-w-[12rem] items-center justify-center gap-2 rounded-full bg-maiz px-6 py-3 text-lg font-bold text-[#1b1a17] shadow-sm ring-1 ring-[#1b1a17]/10 transition-opacity disabled:opacity-50"
          data-testid="tour-start"
        >
          {ready ? t("walkthrough.start") : t("walkthrough.loading")}
        </button>
        <p className="mt-4 text-xs text-muted">{t("walkthrough.keys")}</p>
        <p className="mt-1 text-xs text-muted">{t("walkthrough.samples")}</p>
        <button type="button" onClick={onExit} className="mt-6 text-sm text-muted underline underline-offset-2 hover:text-ink">
          {t("walkthrough.exit")}
        </button>
      </div>
    </motion.div>
  );
}

interface BarProps {
  barRef: React.RefObject<HTMLDivElement | null>;
  started: boolean;
  step: number;
  caption: string;
  reduce: boolean;
  onNext: () => void;
  onBack: () => void;
  onRestart: () => void;
  onExit: () => void;
  onOpenApp: () => void;
}

function ControlBar({ barRef, started, step, caption, reduce, onNext, onBack, onRestart, onExit, onOpenApp }: BarProps) {
  const { t } = useI18n();
  const last = step === LAST;
  const icon = "rounded-full p-1.5 sm:p-2 text-ink transition-colors hover:bg-surface disabled:opacity-30";
  return (
    <div ref={barRef} className="relative z-[60] h-[11rem] shrink-0 border-t border-line bg-paper sm:h-[7.5rem]" data-tour-bar>
      <div className="mx-auto flex h-full max-w-6xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:gap-8">
        <div className="relative min-h-0 flex-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={started ? step : "pre"}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0.1 : 0.2 }}
              className="text-[15px] leading-snug sm:font-serif sm:text-xl"
              aria-live="polite"
            >
              {started ? caption : ""}
            </motion.p>
          </AnimatePresence>
        </div>
        <div className="flex shrink-0 items-center justify-end gap-1">
          <span className={`mr-auto whitespace-nowrap text-xs tabular-nums text-muted sm:mr-2 ${last ? "max-sm:hidden" : ""}`}>{t("walkthrough.step", { n: step + 1, total: WALK_STEPS.length })}</span>
          <button type="button" onClick={onExit} className={icon} aria-label={t("walkthrough.exit")} title={t("walkthrough.exit")}>
            <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 5l10 10M15 5L5 15" /></svg>
          </button>
          <button type="button" onClick={onRestart} disabled={!started} className={icon} aria-label={t("walkthrough.restart")} title={t("walkthrough.restart")}>
            <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M4 10a6 6 0 1 0 2-4.5M4 4v3h3" /></svg>
          </button>
          <button type="button" onClick={onBack} disabled={!started || step === 0} className="whitespace-nowrap rounded-full border border-line px-3 py-2 text-sm font-medium disabled:opacity-30 sm:px-4" data-testid="tour-back">
            <span aria-hidden className="sm:hidden">←</span>
            <span className="max-sm:sr-only">{t("walkthrough.back")}</span>
          </button>
          {last ? (
            <>
              <Link href="/apply" className="whitespace-nowrap rounded-full border border-ink/20 px-3 py-2 text-sm font-medium sm:px-4">{t("walkthrough.endApply")}</Link>
              <button type="button" onClick={onOpenApp} className="whitespace-nowrap rounded-full bg-ink px-3 py-2 text-sm font-medium text-paper sm:px-4">{t("walkthrough.finish")}</button>
            </>
          ) : (
            <button type="button" onClick={onNext} disabled={!started} className="whitespace-nowrap rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper disabled:opacity-30 sm:px-5" data-testid="tour-next">
              {t("walkthrough.next")} →
            </button>
          )}
        </div>
      </div>
      <p className="absolute bottom-1 left-0 right-0 hidden text-center text-[10px] text-muted sm:block">{t("walkthrough.keys")}</p>
    </div>
  );
}

/* ---------- Header shown once "logged in" ---------- */

function TourAppHeader({ role }: { role: WalkState["role"] }) {
  const { t } = useI18n();
  const unread = useFeed().slice(0, 5).length;
  return (
    <header className="h-full border-b border-line bg-paper">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4">
        <span className="flex items-center gap-2">
          <Logo className="h-6 w-6 text-green" />
          <span className="hidden font-serif text-lg font-semibold sm:inline">Puente</span>
        </span>
        <div className="inline-flex rounded-full border border-line bg-surface p-1 text-sm">
          {(["investor", "startup"] as const).map((r) => (
            <span key={r} data-tour={`tour-role-${r}`} className={`relative rounded-full px-3 py-1 font-medium ${role === r ? "text-paper" : "text-muted"}`}>
              {role === r && <motion.span layoutId="tour-role-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 300, damping: 30 }} />}
              <span className="relative">{t(`platform.roles.${r}`)}</span>
            </span>
          ))}
        </div>
        <span className="relative ml-auto rounded-full p-2 text-muted" aria-label={t("feed.bellUnread", { n: unread })}>
          <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
            <path d="M5 8a5 5 0 0 1 10 0v4l1.5 2.5h-13L5 12zM8 16.5a2 2 0 0 0 4 0" />
          </svg>
          <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-achiote px-1 text-[10px] font-bold text-white">{unread}</span>
        </span>
      </div>
    </header>
  );
}

/* ---------- Scenes ---------- */

function HomeScene({ play }: { play: boolean }) {
  const { t } = useI18n();
  return (
    <section className="relative h-full overflow-hidden">
      <Topography />
      <div className="relative mx-auto flex h-full max-w-6xl flex-col justify-center px-6">
        <p className="font-serif text-2xl text-muted">{t("home.title")}</p>
        <div className="mt-8">
          <StatBlock play={play} size="xl" />
        </div>
      </div>
    </section>
  );
}

function MapScene({ s, reduce, onReady }: { s: WalkState; reduce: boolean; onReady: () => void }) {
  const { t } = useI18n();
  const { allPublic } = useDirectory();
  const selected = s.selectedMember ? allPublic.find((m) => m.id === s.selectedMember) : undefined;
  return (
    <div className="relative h-full">
      <MapView
        className="h-full w-full"
        layers={{ members: true, lines: true, deals: true, gap: s.gap }}
        focus="medellin"
        selected={s.selectedMember ? { kind: "member", id: s.selectedMember } : null}
        onReady={onReady}
      />
      <aside className="absolute left-3 top-3 z-10 w-56 rounded-2xl border border-line bg-surface/95 p-3 shadow-lg sm:left-4 sm:top-4 sm:w-72 sm:p-4">
        <p className="font-semibold sm:text-lg">{t("map.title")}</p>
        <div className="mt-2 flex items-center gap-2.5 text-sm">
          <span data-tour="gap-toggle" className="relative inline-flex h-5 w-9 shrink-0 rounded-full bg-line">
            <motion.span className="absolute inset-0 rounded-full bg-green" initial={false} animate={{ opacity: s.gap ? 1 : 0 }} transition={{ duration: 0.2 }} />
            <motion.span
              className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-paper shadow"
              initial={false}
              animate={{ x: s.gap ? 16 : 0 }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 30 }}
            />
          </span>
          {t("map.layerGap")}
        </div>
        <div className="hidden sm:block">
          <MapLegend gap={s.gap} />
        </div>
      </aside>
      <AnimatePresence>
        {selected && (
          <motion.aside
            key={selected.id}
            initial={{ opacity: 0, y: reduce ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.15 : 0.3, ease: EASE }}
            data-scroll
            className="absolute inset-x-3 bottom-3 z-20 max-h-[70%] overflow-y-auto rounded-2xl border border-line bg-surface p-4 shadow-xl sm:inset-x-auto sm:bottom-auto sm:right-4 sm:top-4 sm:max-h-[calc(100%-2rem)] sm:w-[22rem] sm:p-5"
          >
            <MemberDetails member={selected} onApply={noop} onDemo={noop} />
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}

const APP_NAV: Record<WalkState["role"], { key: string; view?: WalkState["appView"]; tour?: string }[]> = {
  startup: [
    { key: "platform.nav.home", view: "home" },
    { key: "platform.nav.matches", view: "matches", tour: "tour-nav-matches" },
    { key: "platform.nav.inbox" },
    { key: "platform.nav.profile" },
  ],
  investor: [
    { key: "platform.nav.home", view: "home" },
    { key: "platform.nav.discover", view: "investor" },
    { key: "platform.nav.map" },
    { key: "platform.nav.inbox" },
    { key: "platform.nav.pipeline" },
  ],
};

function AppScene({ s, reduce }: { s: WalkState; reduce: boolean }) {
  const { t } = useI18n();
  return (
    <div className="flex h-full flex-col">
      <nav className="shrink-0 border-b border-line bg-paper">
        <div className="mx-auto flex max-w-7xl gap-1 overflow-hidden px-4 py-2">
          {APP_NAV[s.role].map((n) => {
            const on = n.view === s.appView;
            return (
              <span key={n.key} data-tour={n.tour} className={`relative shrink-0 rounded-full px-3 py-1.5 text-sm ${on ? "font-medium text-ink" : "text-muted"}`}>
                {on && <motion.span layoutId="tour-nav-pill" className="absolute inset-0 rounded-full bg-surface shadow-sm" transition={{ type: "spring", stiffness: 300, damping: 30 }} />}
                <span className="relative">{t(n.key)}</span>
              </span>
            );
          })}
        </div>
      </nav>
      <div className="relative min-h-0 flex-1">
        <Layer on={s.appView === "home"} reduce={reduce}>
          <Scroll>
            <AppHome filter={s.feedFilter} />
          </Scroll>
        </Layer>
        <Layer on={s.appView === "matches"} reduce={reduce}>
          <Scroll>
            <Matches s={s} reduce={reduce} />
          </Scroll>
        </Layer>
        <Layer on={s.appView === "investor"} reduce={reduce}>
          <Scroll>
            <InvestorView directory={demoDirectory} asideFirst asideExtra={<Abroad />} />
          </Scroll>
          <MentorOverlay open={s.mentorOpen} reduce={reduce} />
        </Layer>
      </div>
    </div>
  );
}

function Scroll({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-full overflow-y-auto" data-scroll>
      <div className="mx-auto max-w-7xl px-4 py-6">{children}</div>
    </div>
  );
}

function AppHome({ filter }: { filter: WalkState["feedFilter"] }) {
  const { t } = useI18n();
  const founder = startupById(DEMO_FOUNDER_STARTUP_ID)!.members.founders[0].name.split(" ")[0];
  return (
    <>
      <h1 className="text-3xl font-semibold">{t("feed.hello", { name: founder })}</h1>
      <p className="mt-1 text-muted">{t("feed.lede")}</p>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <HomeFeed filter={filter} onFilter={noop} />
        <HomeSidebar role="startup" />
      </div>
    </>
  );
}

function Matches({ s, reduce }: { s: WalkState; reduce: boolean }) {
  const { t } = useI18n();
  const startup = startupById(DEMO_FOUNDER_STARTUP_ID)!;
  const matches = useMemo(() => matchesForStartup(startup, demoInvestors).slice(0, 4), [startup]);
  const open = matches.find((m) => m.member.id === s.matchOpen);
  const note = t("walkthrough.introNote");
  const fade = { duration: reduce ? 0.15 : 0.3, ease: EASE };

  return (
    <>
      <h1 className="text-3xl font-semibold">{t("app.matchesTitle")}</h1>
      <p className="mt-1 text-muted">{t("app.matchesLede", { company: startup.name })}</p>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_24rem]">
        <ol className="space-y-3">
          {matches.map((m) => {
            const on = m.member.id === s.matchOpen;
            return (
              <li key={m.member.id} data-tour={`match-row-${m.member.id}`} className="relative flex items-center gap-4 rounded-2xl border border-line bg-surface p-4">
                <motion.span className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-green" initial={false} animate={{ opacity: on ? 1 : 0 }} transition={fade} aria-hidden />
                <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-green-soft text-green">
                  <span className="font-serif text-xl font-semibold leading-none">{m.score}</span>
                  <span className="text-[9px] uppercase tracking-wider">{t("app.matchScore")}</span>
                </div>
                <InvestorAvatar inv={m.member} size={36} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{m.member.name}</span>
                    <SampleTag />
                  </div>
                  <p className="truncate text-sm text-muted">
                    {m.member.diaspora && m.member.homeCity ? `${m.member.city} · ${t("fields.from")} ${m.member.homeCity}` : `${t(`investorKinds.${m.member.kind}`)} · ${m.member.city}`}
                  </p>
                </div>
                <span className="hidden text-xs text-muted sm:block">{t("app.showReasons")}</span>
              </li>
            );
          })}
        </ol>

        <div className="space-y-4">
          {/* Reserved space: the reasons and the status fade in without moving anything. */}
          <div className="relative min-h-[17rem] rounded-2xl border border-line bg-surface p-4">
            <AnimatePresence mode="wait" initial={false}>
              {open ? (
                <motion.div key={open.member.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade}>
                  <p className="text-xs font-medium uppercase tracking-wider text-muted">{t("app.whyMatch")}</p>
                  <p className="mt-1 font-semibold">{open.member.name}</p>
                  <VerifiedBadge verifiedAt={open.member.verifiedAt} className="mt-1" />
                  <div className="mt-3">
                    <ReasonList reasons={open.reasons} />
                  </div>
                  <span
                    data-tour="reasons-request"
                    className={`mt-4 inline-block rounded-full px-4 py-2 text-sm font-medium ${s.introStatus == null ? "bg-ink text-paper" : "bg-green-soft text-green"}`}
                  >
                    {s.introStatus == null ? t("app.requestIntro") : `✓ ${t("app.introRequested")}`}
                  </span>
                </motion.div>
              ) : (
                <motion.p key="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} className="flex h-[15rem] items-center justify-center text-center text-sm text-muted">
                  {t("walkthrough.pickMatch")}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
          <div className="relative min-h-[10rem]">
            <motion.div initial={false} animate={{ opacity: s.introStatus == null ? 0 : 1 }} transition={fade}>
              <IntroTimeline name={open?.member.name ?? matches[0]?.member.name ?? ""} status={s.introStatus ?? 0} />
            </motion.div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {s.modal && open && <IntroModal name={open.member.name} note={note.slice(0, Math.round(s.typed * note.length))} onNote={noop} onSend={noop} onCancel={noop} readOnly />}
      </AnimatePresence>
    </>
  );
}

function Abroad() {
  const { t } = useI18n();
  const abroad = demoInvestors.filter((i) => i.diaspora);
  return (
    <div className="mt-4 rounded-2xl border border-line bg-surface p-4">
      <p className="text-sm font-semibold">{t("walkthrough.abroad")}</p>
      <ul className="mt-2 space-y-1">
        {abroad.map((d) => (
          <li key={d.id} data-tour={`abroad-${d.id}`} className="flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-sm">
            <span className="truncate font-medium">{d.name}</span>
            <span className="shrink-0 text-xs text-ochre">
              {d.city} → {d.homeCity}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MentorOverlay({ open, reduce }: { open: boolean; reduce: boolean }) {
  const mariana = demoInvestors.find((d) => d.id === "mariana-pacheco")!;
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="absolute inset-0 z-20 flex items-center justify-center bg-ink/30 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0.15 : 0.3, ease: EASE }}
        >
          <motion.div
            className="w-full max-w-sm shadow-2xl"
            initial={{ y: reduce ? 0 : 16 }}
            animate={{ y: 0 }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 30 }}
          >
            <DiasporaCard member={mariana} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function EndCard() {
  const { t } = useI18n();
  return (
    <section className="relative flex h-full items-center justify-center overflow-hidden bg-green text-paper">
      <div className="absolute inset-0 opacity-60 [--contour:var(--paper)]">
        <Topography />
      </div>
      <div className="relative px-6 text-center">
        <Logo className="mx-auto h-14 w-14" />
        <h1 className="mt-6 text-4xl font-semibold sm:text-6xl">Puente Venture Network</h1>
        <p className="mt-4 font-serif text-2xl">{t("walkthrough.endTitle")}</p>
        <p className="mt-10 text-sm tracking-wide opacity-90">{t("tour.builtBy")}</p>
        <p className="mt-2 text-xs opacity-70">{t("tour.endSamples")}</p>
      </div>
    </section>
  );
}
