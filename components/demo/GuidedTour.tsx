"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { createContext, Suspense, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import { useDemo } from "@/lib/demo";
import { DEMO_INVESTOR_ID } from "@/lib/demo-ids";
import { useDemoStore } from "@/lib/demo-store";
import { EXPLORE_URL, TOUR_STEPS, type Target, type TourCtx } from "@/lib/guided-tour";
import { useI18n } from "@/lib/i18n";

/*
 * The demo tour: auto-playing, about 35 seconds, skippable at any moment. Each step opens a
 * page, moves a cursor to an element, "clicks" it, and the app reacts. Clicking anywhere in the
 * app pauses it. Lives at the root so it survives page changes.
 */

interface TourValue {
  active: boolean;
  start: (from?: number) => void;
  stop: () => void;
}

const Ctx = createContext<TourValue | null>(null);

export function useGuidedTour() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useGuidedTour must be used inside GuidedTourProvider");
  return ctx;
}

const CLICK_DELAY = 450; // cursor travel (300 ms) plus a beat before the click
const FIND_TIMEOUT = 1000;

export function GuidedTourProvider({ children }: { children: React.ReactNode }) {
  const [active, setActive] = useState(false);
  const [from, setFrom] = useState(0);
  const [runId, setRunId] = useState(0);
  const [ended, setEnded] = useState(false);
  const start = useCallback((n = 0) => {
    setFrom(n);
    setRunId((r) => r + 1);
    setEnded(false);
    setActive(true);
  }, []);
  const stop = useCallback(() => {
    setActive(false);
    setEnded(true);
  }, []);
  const value = useMemo(() => ({ active, start, stop }), [active, start, stop]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <Suspense>
        {active ? <Tour key={runId} from={from} onEnd={stop} /> : ended && <ReplayButton onReplay={() => start(0)} />}
      </Suspense>
    </Ctx.Provider>
  );
}

function ReplayButton({ onReplay }: { onReplay: () => void }) {
  const { t } = useI18n();
  const demo = useDemo();
  const pathname = usePathname();
  if (!demo.active || pathname === "/tour") return null;
  return (
    <button
      type="button"
      onClick={onReplay}
      className="fixed bottom-4 right-4 z-[90] inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper shadow-lg transition-transform hover:-translate-y-0.5"
    >
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
        <path d="M4 10a6 6 0 1 0 2-4.5M4 4v3h3" />
      </svg>
      {t("demoTour.replay")}
    </button>
  );
}

const sameRoute = (route: string, pathname: string, search: string) => {
  const [p, q = ""] = route.split("?");
  if (p !== pathname) return false;
  const have = new URLSearchParams(search);
  return [...new URLSearchParams(q).entries()].every(([k, v]) => have.get(k) === v);
};

/** The first visible element among the alternatives. Hidden at this screen size counts as missing. */
const find = (target: Target) => {
  for (const t of Array.isArray(target) ? target : [target]) {
    const el = document.querySelector<HTMLElement>(`[data-demo="${t}"]`);
    if (el && el.getClientRects().length > 0) return el;
  }
  return null;
};

function Tour({ from, onEnd }: { from: number; onEnd: () => void }) {
  const { t } = useI18n();
  const store = useDemoStore();
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const reduce = !!useReducedMotion();

  const [step, setStep] = useState(from);
  const [playing, setPlaying] = useState(true);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [target, setTarget] = useState<Target | null>(null);
  const [clickKey, setClickKey] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const elapsed = useRef(0);
  const fired = useRef<Set<number>>(new Set());
  const s = TOUR_STEPS[step];
  const last = step === TOUR_STEPS.length - 1;

  const ctx: TourCtx = useMemo(
    () => ({
      go: (url) => router.push(url, { scroll: false }),
      setRole: store.setRole,
      setInvestor: store.setInvestor,
      setIntro: store.setIntro,
    }),
    [router, store.setRole, store.setInvestor, store.setIntro],
  );
  const ctxRef = useRef(ctx);
  ctxRef.current = ctx;

  // Warm up every page the tour visits.
  useEffect(() => {
    for (const st of TOUR_STEPS) if (st.route) router.prefetch(st.route);
    ["/app/investor/startups/telar-finanzas", "/app/investor/inbox?c=c-a16z-nomina", "/app/investor?view=map&fresh=1"].forEach((r) => router.prefetch(r));
  }, [router]);

  // Enter a step: reset its clock, set the scene, open its page.
  useEffect(() => {
    elapsed.current = 0;
    fired.current = new Set();
    setProgress(0);
    setTarget(null);
    setReady(false);
    const c = ctxRef.current;
    if (s.setup?.role) c.setRole(s.setup.role);
    if (s.setup?.investorId) c.setInvestor(s.setup.investorId);
    s.setup?.reset?.(c);
    if (s.route && !sameRoute(s.route, window.location.pathname, window.location.search.slice(1))) {
      if (window.location.pathname === "/demo") router.replace(s.route, { scroll: false });
      else router.push(s.route, { scroll: false });
    }
    window.scrollTo({ top: 0, behavior: "auto" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  // The step's clock starts once its page is showing.
  useEffect(() => {
    if (!ready && (!s.route || sameRoute(s.route, pathname, search))) setReady(true);
  }, [pathname, search, s.route, ready]);

  const goTo = useCallback((n: number) => setStep(Math.max(0, Math.min(TOUR_STEPS.length - 1, n))), []);
  const next = useCallback(() => !last && goTo(step + 1), [goTo, last, step]);
  const back = useCallback(() => goTo(step - 1), [goTo, step]);

  // If the step's key element doesn't show up within 1 s, skip the step rather than freeze.
  // Seeing it once is enough: the step's own clicks may navigate away from it.
  const nextRef = useRef(next);
  nextRef.current = next;
  useEffect(() => {
    if (!ready || !s.mustFind) return;
    const t0 = performance.now();
    const id = setInterval(() => {
      if (find(s.mustFind!)) clearInterval(id);
      else if (performance.now() - t0 > FIND_TIMEOUT) {
        clearInterval(id);
        nextRef.current();
      }
    }, 100);
    return () => clearInterval(id);
  }, [ready, s]);

  // The clock: runs beats at their time and moves on when the step is over.
  useEffect(() => {
    if (!ready || !playing) return;
    let raf = 0;
    let prev = performance.now();
    let lastPaint = 0;
    const tick = (now: number) => {
      elapsed.current += now - prev;
      prev = now;
      const e = elapsed.current;
      s.beats.forEach((b, i) => {
        if (b.target && e >= b.at && !fired.current.has(i * 2)) {
          fired.current.add(i * 2);
          setTarget(b.target);
        }
        const runAt = b.click ? b.at + CLICK_DELAY : b.at;
        if (e >= runAt && !fired.current.has(i * 2 + 1)) {
          fired.current.add(i * 2 + 1);
          if (b.click) setClickKey((k) => k + 1);
          b.run?.(ctxRef.current);
        }
      });
      if (s.duration && now - lastPaint > 80) {
        lastPaint = now;
        setProgress(Math.min(1, e / s.duration));
      }
      if (s.duration && e >= s.duration) {
        next();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ready, playing, s, next]);

  // Follow the highlighted element as the page loads, scrolls or resizes.
  const targetKey = target ? JSON.stringify(target) : null;
  useEffect(() => {
    setRect(null);
    if (!targetKey) return;
    const target = JSON.parse(targetKey) as Target;
    let raf = 0;
    let scrolled = false;
    const tick = () => {
      const el = find(target);
      if (el) {
        if (!scrolled) {
          scrolled = true;
          const r = el.getBoundingClientRect();
          if (r.top < 80 || r.bottom > window.innerHeight - 140) el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
        }
        const r = el.getBoundingClientRect();
        setRect((p) => (p && Math.abs(p.x - r.x) < 1 && Math.abs(p.y - r.y) < 1 && Math.abs(p.width - r.width) < 1 && Math.abs(p.height - r.height) < 1 ? p : r));
      } else setRect(null);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [targetKey, reduce]);

  const skip = useCallback(() => {
    store.setRole("investor");
    store.setInvestor(DEMO_INVESTOR_ID);
    router.push(EXPLORE_URL, { scroll: false });
    onEnd();
  }, [store, router, onEnd]);

  // Clicking anywhere in the app pauses the tour, so it never fights the viewer.
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest("[data-tour-ui]")) setPlaying(false);
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest("input, textarea, select");
      if (e.key === "Escape") skip();
      else if (typing) return;
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") back();
      else if (e.key === " ") {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, back, skip]);

  const pad = 6;
  const cursorAt = rect ? { x: rect.left + Math.min(rect.width / 2, 70), y: rect.top + Math.min(rect.height / 2, 26) } : null;
  const fade = { duration: reduce ? 0.2 : 0.25 };

  return (
    <div className="pointer-events-none fixed inset-0 z-[85]" aria-live="polite">
      {/* Spotlight */}
      {s.card ? (
        <motion.div key="dim" className="absolute inset-0 bg-[rgba(17,20,15,0.5)]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={fade} />
      ) : (
        rect && (
          <motion.div
            key="spotlight"
            className="absolute left-0 top-0 rounded-2xl ring-[3px] ring-maiz"
            initial={false}
            animate={{ x: rect.left - pad, y: rect.top - pad, opacity: 1 }}
            transition={reduce ? { duration: 0 } : { duration: 0.25, ease: "easeOut" }}
            style={{ width: rect.width + pad * 2, height: rect.height + pad * 2, boxShadow: "0 0 0 9999px rgba(17, 20, 15, 0.32)" }}
          />
        )
      )}

      {/* Cursor */}
      {cursorAt && !s.card && (
        <motion.div
          className="absolute left-0 top-0"
          initial={false}
          animate={{ x: cursorAt.x, y: cursorAt.y, opacity: 1 }}
          transition={reduce ? { duration: 0 } : { duration: 0.3, ease: "easeOut" }}
        >
          <AnimatePresence>
            {clickKey > 0 && (
              <motion.span
                key={clickKey}
                className="absolute -left-4 -top-4 h-8 w-8 rounded-full border-2 border-maiz bg-maiz/30"
                initial={{ scale: 0.3, opacity: 0.9 }}
                animate={{ scale: 1.6, opacity: 0 }}
                transition={{ duration: 0.5 }}
              />
            )}
          </AnimatePresence>
          <svg width="22" height="22" viewBox="0 0 24 24" className="-translate-x-[3px] -translate-y-[2px] drop-shadow-md" aria-hidden>
            <path d="M4 2.5l15 9.2-6.6 1.4 3.8 7.2-2.7 1.4-3.8-7.2L4.6 19z" fill="#1b1a17" stroke="#fbf8f1" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        </motion.div>
      )}

      {/* Welcome and closing cards */}
      <AnimatePresence>
        {s.card && (
          <motion.div
            key={s.id}
            data-tour-ui
            role="dialog"
            aria-labelledby="tour-card-title"
            initial={{ opacity: 0, scale: reduce ? 1 : 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
            className="pointer-events-auto absolute left-1/2 top-1/2 w-[min(30rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-line bg-surface p-6 text-center shadow-2xl"
          >
            <Logo className="mx-auto h-10 w-10 text-green" />
            <h2 id="tour-card-title" className="mt-3 text-2xl font-semibold">{t(`demoTour.titles.${s.id}`)}</h2>
            <p className="mt-2 text-muted">{t(`demoTour.captions.${s.id}`)}</p>
            {last && (
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <button type="button" onClick={skip} className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper">{t("demoTour.explore")}</button>
                <Link href="/apply" onClick={onEnd} className="rounded-full bg-maiz px-5 py-2.5 text-sm font-medium text-[#1b1a17]">{t("demoTour.apply")}</Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Skip, always top-right */}
      <button
        type="button"
        data-tour-ui
        onClick={skip}
        className="pointer-events-auto absolute right-3 top-3 z-10 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-paper shadow-lg ring-2 ring-paper"
      >
        {t("demoTour.skip")} <span className="hidden opacity-60 sm:inline">· Esc</span>
      </button>

      {/* Caption and controls */}
      <div
        data-tour-ui
        className="pointer-events-auto absolute inset-x-3 bottom-3 rounded-2xl border border-line bg-surface/95 p-3 shadow-2xl backdrop-blur sm:inset-x-auto sm:left-1/2 sm:w-[min(42rem,calc(100vw-2rem))] sm:-translate-x-1/2 sm:p-4"
      >
        {!s.card && (
          <AnimatePresence mode="wait">
            <motion.p key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} className="font-serif text-base leading-snug sm:text-lg">
              {t(`demoTour.captions.${s.id}`)}
            </motion.p>
          </AnimatePresence>
        )}
        <div className={`flex items-center gap-2 ${s.card ? "" : "mt-2.5"}`}>
          <ol className="flex flex-1 items-center gap-1" aria-label={t("demoTour.progress")}>
            {TOUR_STEPS.map((st, i) => (
              <li key={st.id} className="flex-1">
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={t("demoTour.goTo", { n: i + 1 })}
                  aria-current={i === step ? "step" : undefined}
                  className="group block w-full py-2"
                >
                  <span className="block h-1.5 overflow-hidden rounded-full bg-line transition-colors group-hover:bg-muted/40">
                    <span
                      className="block h-full origin-left rounded-full bg-maiz"
                      style={{ transform: `scaleX(${i < step ? 1 : i > step ? 0 : st.duration ? progress : 1})` }}
                    />
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <span className="w-9 text-center text-xs tabular-nums text-muted">{step + 1}/{TOUR_STEPS.length}</span>
          <div className="flex items-center gap-0.5">
            <IconButton label={t("demoTour.back")} onClick={back} disabled={step === 0} d="M12 5l-5 5 5 5" />
            <IconButton label={playing ? t("demoTour.pause") : t("demoTour.play")} onClick={() => setPlaying((p) => !p)} d={playing ? "M7 5v10M13 5v10" : "M7 5l8 5-8 5z"} strong />
            <IconButton label={t("demoTour.next")} onClick={next} disabled={last} d="M8 5l5 5-5 5" />
          </div>
        </div>
      </div>
    </div>
  );
}

function IconButton({ label, onClick, d, disabled, strong }: { label: string; onClick: () => void; d: string; disabled?: boolean; strong?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors disabled:opacity-30 ${strong ? "bg-ink text-paper" : "hover:bg-paper"}`}
    >
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill={strong && d.includes("z") ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
        <path d={d} />
      </svg>
    </button>
  );
}
