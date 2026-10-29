"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { createContext, Suspense, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import { useDemo } from "@/lib/demo";
import { DEMO_INVESTOR_ID } from "@/lib/demo-ids";
import { useDemoStore } from "@/lib/demo-store";
import { AUTOPLAY_MS, EXPLORE_URL, TOUR_STEPS, type Target, type TourCtx } from "@/lib/guided-tour";
import { useI18n } from "@/lib/i18n";

/*
 * The demo tour. Step-by-step by default (Next or →), with an optional Autoplay. Each step
 * spotlights a real element of the live app (the rest of the page is dimmed and blurred) and
 * explains it in a card placed beside it. "Try it" steps wait for the viewer to click; Next
 * does it for them. Lives at the root so it survives page changes.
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

const FIND_TIMEOUT = 1000;
const ADVANCE_AFTER_TRY = 900;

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

type Box = { x: number; y: number; w: number; h: number };

function useViewport() {
  const [vp, setVp] = useState({ w: 1280, h: 800 });
  useLayoutEffect(() => {
    const on = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    on();
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return vp;
}

function Tour({ from, onEnd }: { from: number; onEnd: () => void }) {
  const { t } = useI18n();
  const store = useDemoStore();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const search = params.toString();
  const reduce = !!useReducedMotion();
  const vp = useViewport();
  const mobile = vp.w < 640;

  const [step, setStep] = useState(from);
  const [autoplay, setAutoplay] = useState(false);
  const [ready, setReady] = useState(false);
  const [rect, setRect] = useState<Box | null>(null);
  const [cardH, setCardH] = useState(260);
  const [triedOnce, setTriedOnce] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const s = TOUR_STEPS[step];
  const last = step === TOUR_STEPS.length - 1;
  const total = TOUR_STEPS.length;

  const ctx: TourCtx = useMemo(
    () => ({ go: (url) => router.push(url, { scroll: false }), setRole: store.setRole, setInvestor: store.setInvestor, setIntro: store.setIntro }),
    [router, store.setRole, store.setInvestor, store.setIntro],
  );
  const ctxRef = useRef(ctx);
  useEffect(() => {
    ctxRef.current = ctx;
  }, [ctx]);

  // Warm up every page the tour visits.
  useEffect(() => {
    for (const st of TOUR_STEPS) if (st.route) router.prefetch(st.route);
  }, [router]);

  const goTo = useCallback((n: number) => setStep(Math.max(0, Math.min(total - 1, n))), [total]);

  // Enter a step: set the scene and open its page.
  useEffect(() => {
    setReady(false);
    setRect(null);
    setTriedOnce(false);
    const c = ctxRef.current;
    if (s.setup?.role) c.setRole(s.setup.role);
    if (s.setup?.investorId) c.setInvestor(s.setup.investorId);
    s.setup?.reset?.(c);
    if (s.route && !sameRoute(s.route, window.location.pathname, window.location.search.slice(1))) {
      if (window.location.pathname === "/demo") router.replace(s.route);
      else router.push(s.route);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  useEffect(() => {
    if (!ready && (!s.route || sameRoute(s.route, pathname, search))) setReady(true);
  }, [pathname, search, s.route, ready]);

  // "Try it": has it been done? (Only checked once the step's own page is showing.)
  const tryDone = !!s.tryIt && ready && s.tryIt.done({ pathname, params, conversations: store.conversations });
  useEffect(() => {
    if (tryDone) setTriedOnce(true);
  }, [tryDone]);
  const waiting = !!s.tryIt && ready && !triedOnce;
  const spotTarget: Target | undefined = s.tryIt && waiting ? s.tryIt.target : s.target;

  const next = useCallback(() => {
    if (s.tryIt && waiting) return s.tryIt.doIt(ctxRef.current); // the step moves on once it's done
    if (!last) goTo(step + 1);
  }, [s, waiting, last, goTo, step]);
  const back = useCallback(() => goTo(step - 1), [goTo, step]);

  // Once a "Try it" is done (by the viewer, by Next or by Autoplay), move on after a beat.
  useEffect(() => {
    if (!triedOnce || last) return;
    const id = setTimeout(() => goTo(step + 1), ADVANCE_AFTER_TRY);
    return () => clearTimeout(id);
  }, [triedOnce, last, goTo, step]);

  // Autoplay: do the "Try it" halfway through; otherwise move on at the end.
  const conversationsRef = useRef(store.conversations);
  useEffect(() => {
    conversationsRef.current = store.conversations;
  }, [store.conversations]);
  useEffect(() => {
    if (!autoplay || !ready || last) return;
    const half = setTimeout(() => {
      const st = { pathname: window.location.pathname, params: new URLSearchParams(window.location.search), conversations: conversationsRef.current };
      if (s.tryIt && !s.tryIt.done(st)) s.tryIt.doIt(ctxRef.current);
    }, AUTOPLAY_MS / 2);
    const end = setTimeout(() => !s.tryIt && goTo(step + 1), AUTOPLAY_MS);
    return () => {
      clearTimeout(half);
      clearTimeout(end);
    };
  }, [autoplay, ready, step, s, last, goTo]);

  // A missing target skips the step instead of freezing.
  useEffect(() => {
    if (!ready || !s.target) return;
    const t0 = performance.now();
    const id = setInterval(() => {
      if (find(s.target!) || (s.tryIt && find(s.tryIt.target))) clearInterval(id);
      else if (performance.now() - t0 > FIND_TIMEOUT) {
        clearInterval(id);
        if (!last) goTo(step + 1);
      }
    }, 100);
    return () => clearInterval(id);
  }, [ready, s, step, last, goTo]);

  // Follow the spotlighted element; bring it into view first.
  const spotKey = spotTarget && ready ? JSON.stringify(spotTarget) : null;
  useEffect(() => {
    if (!spotKey) {
      setRect(null);
      return;
    }
    const target = JSON.parse(spotKey) as Target;
    let raf = 0;
    let scrolledFor: Element | null = null;
    const tick = () => {
      const el = find(target);
      if (el) {
        if (scrolledFor !== el) {
          scrolledFor = el;
          const r = el.getBoundingClientRect();
          // Visible area: below the sticky header, and above the bottom sheet on phones.
          const top = 76;
          const bottom = mobile ? window.innerHeight * 0.52 : window.innerHeight - 24;
          const delta = r.top < top ? r.top - top : r.bottom > bottom ? Math.min(r.bottom - bottom, r.top - top) : 0;
          if (delta !== 0) window.scrollBy({ top: delta, behavior: reduce ? "auto" : "smooth" });
        }
        const r = el.getBoundingClientRect();
        setRect((p) => (p && Math.abs(p.x - r.left) < 1 && Math.abs(p.y - r.top) < 1 && Math.abs(p.w - r.width) < 1 && Math.abs(p.h - r.height) < 1 ? p : { x: r.left, y: r.top, w: r.width, h: r.height }));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [spotKey, mobile, reduce]);

  // Measure the card so it can sit beside the element without covering it.
  useLayoutEffect(() => {
    const h = cardRef.current?.offsetHeight;
    if (h && Math.abs(h - cardH) > 2) setCardH(h);
  }, [step, mobile, triedOnce, rect, cardH]);

  const skip = useCallback(() => {
    store.setRole("investor");
    store.setInvestor(DEMO_INVESTOR_ID);
    router.push(EXPLORE_URL, { scroll: false });
    onEnd();
  }, [store, router, onEnd]);

  // Clicking in the app (outside the tour) stops Autoplay so it never fights the viewer.
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest("[data-tour-ui]")) setAutoplay(false);
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return skip();
      if ((e.target as HTMLElement).closest("input, textarea, select")) return;
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, back, skip]);

  // Spotlight hole, a little larger than the element and kept inside the screen.
  const pad = 8;
  const hole =
    rect && !s.card
      ? (() => {
          const x = Math.max(4, rect.x - pad);
          const y = Math.max(4, rect.y - pad);
          return { x, y, w: Math.min(vp.w - 4, rect.x + rect.w + pad) - x, h: Math.min(vp.h - 4, rect.y + rect.h + pad) - y };
        })()
      : null;

  // Card beside the element: right, below, left or above, whichever fits (narrowing to 280 px
  // if that's what it takes); a bottom sheet on phones.
  const place = (() => {
    if (!hole || mobile) return null;
    const g = 16;
    const W = 360;
    const MIN = 280;
    const fitsY = (top: number) => Math.min(Math.max(g, top), vp.h - cardH - g);
    const fitsX = (left: number, w: number) => Math.min(Math.max(g, left), vp.w - w - g);
    const rightRoom = vp.w - g - (hole.x + hole.w + g);
    const leftRoom = hole.x - 2 * g;
    if (rightRoom >= W) return { x: hole.x + hole.w + g, y: fitsY(hole.y), w: W };
    if (hole.y + hole.h + g + cardH <= vp.h - g) return { x: fitsX(hole.x, W), y: hole.y + hole.h + g, w: W };
    if (leftRoom >= W) return { x: hole.x - g - W, y: fitsY(hole.y), w: W };
    if (hole.y - g - cardH >= g) return { x: fitsX(hole.x, W), y: hole.y - g - cardH, w: W };
    if (rightRoom >= MIN) return { x: hole.x + hole.w + g, y: fitsY(hole.y), w: rightRoom };
    if (leftRoom >= MIN) return { x: g, y: fitsY(hole.y), w: leftRoom };
    return { x: vp.w - W - g, y: vp.h - cardH - g, w: W };
  })();

  const veil = "bg-[rgba(17,20,15,0.5)] backdrop-blur-[3px]";
  const fade = { duration: 0.25 };

  const body = (
    <>
      <div className="flex items-center gap-2 pr-1">
        <span className="text-xs font-semibold text-muted">{t("demoTour.stepOf", { n: step + 1, total })}</span>
        <span className="ml-auto inline-flex items-center gap-2 text-xs text-muted">
          <span id="autoplay-label">{t("demoTour.autoplay")}</span>
          <button
            type="button"
            role="switch"
            aria-checked={autoplay}
            aria-labelledby="autoplay-label"
            onClick={() => setAutoplay((a) => !a)}
            className={`relative h-5 w-9 rounded-full transition-colors ${autoplay ? "bg-green" : "bg-line"}`}
          >
            <span className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${autoplay ? "translate-x-4" : ""}`} />
          </button>
        </span>
      </div>
      <h2 id="tour-title" className={`mt-2 font-semibold leading-tight ${s.card ? "text-2xl sm:text-3xl" : "text-xl"}`}>{t(`demoTour.steps.${s.id}.title`)}</h2>
      <p className="mt-2 text-sm text-muted">{t(`demoTour.steps.${s.id}.body`)}</p>
      {s.card === "how" && (
        <ol className="mt-5 grid grid-cols-3 gap-2 text-center">
          {(["apply", "verified", "connect"] as const).map((k, i) => (
            <li key={k} className="relative">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-maiz text-[#1b1a17]">
                <svg viewBox="0 0 20 20" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  {k === "apply" && <path d="M6 3h6l3 3v11H6zM12 3v3h3M8.5 10h4M8.5 13h4" />}
                  {k === "verified" && <path d="M10 2.5l6 2.5v4.5c0 4-2.7 6.7-6 8-3.3-1.3-6-4-6-8V5zM7 10l2.2 2.2L13.5 8" />}
                  {k === "connect" && <path d="M7 7a3 3 0 1 0 0 .01M13 13a3 3 0 1 0 0 .01M9.2 8.8l1.6 2.4" />}
                </svg>
              </span>
              <p className="mt-2 text-sm font-semibold">{t(`demoTour.how.${k}`)}</p>
              <p className="text-xs text-muted">{t(`demoTour.how.${k}Body`)}</p>
              {i < 2 && <span className="absolute -right-2 top-4 text-lg text-muted" aria-hidden>→</span>}
            </li>
          ))}
        </ol>
      )}
      {s.tryIt && (
        <p className={`mt-3 flex items-start gap-2 rounded-xl px-3 py-2 text-sm ${triedOnce ? "bg-green-soft text-green" : "bg-maiz/20"}`}>
          <span aria-hidden>{triedOnce ? "✓" : "👆"}</span>
          {triedOnce ? t("demoTour.tryDone") : t(`demoTour.steps.${s.id}.try`)}
        </p>
      )}
      {s.link && (
        <Link href={s.link.href} className="mt-3 inline-block text-sm font-medium text-caribe underline underline-offset-2">
          {t(s.link.labelKey)}
        </Link>
      )}
      {s.card === "close" && (
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" onClick={skip} className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper">{t("demoTour.explore")}</button>
          <Link href="/apply" onClick={onEnd} className="rounded-full bg-maiz px-5 py-2.5 text-sm font-medium text-[#1b1a17]">{t("demoTour.apply")}</Link>
        </div>
      )}
      <div className="mt-4">
        <ol className="flex gap-1" aria-label={t("demoTour.progress")}>
          {TOUR_STEPS.map((st, i) => (
            <li key={st.id} className="flex-1">
              <button type="button" onClick={() => goTo(i)} aria-label={t("demoTour.goTo", { n: i + 1 })} aria-current={i === step ? "step" : undefined} className="block w-full py-1.5">
                <span className={`block h-1.5 rounded-full transition-colors ${i <= step ? "bg-maiz" : "bg-line hover:bg-muted/40"}`} />
              </button>
            </li>
          ))}
        </ol>
        <div className="mt-2 flex items-center justify-between gap-2">
          <button type="button" onClick={back} disabled={step === 0} className="rounded-full border border-line px-4 py-2 text-sm disabled:opacity-30">
            {t("demoTour.back")}
          </button>
          {!last && (
            <button type="button" onClick={next} className="rounded-full bg-ink px-5 py-2 text-sm font-medium text-paper">
              {waiting ? t("demoTour.doIt") : t("demoTour.next")} →
            </button>
          )}
        </div>
      </div>
    </>
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-[85]" aria-live="polite">
      {/* Dim and blur everything except the spotlighted element. */}
      {hole ? (
        <>
          <div className={`absolute left-0 right-0 top-0 ${veil}`} style={{ height: hole.y }} />
          <div className={`absolute bottom-0 left-0 right-0 ${veil}`} style={{ top: hole.y + hole.h }} />
          <div className={`absolute left-0 ${veil}`} style={{ top: hole.y, height: hole.h, width: hole.x }} />
          <div className={`absolute right-0 ${veil}`} style={{ top: hole.y, height: hole.h, left: hole.x + hole.w }} />
          <motion.div
            key={`ring-${spotKey}`}
            className="absolute left-0 top-0 rounded-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={fade}
            style={{ transform: `translate(${hole.x}px, ${hole.y}px)`, width: hole.w, height: hole.h, boxShadow: "0 0 0 2px var(--maiz), 0 0 18px 4px rgba(242, 184, 7, 0.45)" }}
          >
            {!reduce && (
              <motion.span
                className="absolute inset-0 rounded-2xl"
                style={{ boxShadow: "0 0 0 2px var(--maiz)" }}
                animate={{ opacity: [0.7, 0.15, 0.7] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              />
            )}
          </motion.div>
        </>
      ) : (
        <motion.div key="veil" className={`absolute inset-0 ${veil}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={fade} />
      )}

      {/* Skip, always top-right */}
      <button
        type="button"
        data-tour-ui
        onClick={skip}
        className="pointer-events-auto absolute right-3 top-3 z-10 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-paper shadow-lg ring-2 ring-paper"
      >
        {t("demoTour.skip")} <span className="hidden opacity-60 sm:inline">· Esc</span>
      </button>

      {/* Explanation card */}
      <AnimatePresence mode="wait">
        {!hole ? (
          <motion.div
            key={`card-${s.id}`}
            ref={cardRef}
            data-tour-ui
            role="dialog"
            aria-labelledby="tour-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
            className="pointer-events-auto absolute left-1/2 top-1/2 max-h-[calc(100dvh-5rem)] w-[min(32rem,calc(100vw-1.5rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl border border-line bg-surface p-6 shadow-2xl"
          >
            {s.card && <Logo className="mb-2 h-9 w-9 text-green" />}
            {body}
          </motion.div>
        ) : mobile ? (
          <motion.div
            key={`sheet-${s.id}`}
            ref={cardRef}
            data-tour-ui
            role="dialog"
            aria-labelledby="tour-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
            className="pointer-events-auto absolute inset-x-2 bottom-2 max-h-[46dvh] overflow-y-auto rounded-3xl border border-line bg-surface p-4 shadow-2xl"
          >
            {body}
          </motion.div>
        ) : (
          <motion.div
            key={`tip-${s.id}`}
            ref={cardRef}
            data-tour-ui
            role="dialog"
            aria-labelledby="tour-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
            className="pointer-events-auto absolute left-0 top-0 rounded-3xl border border-line bg-surface p-5 shadow-2xl"
            style={{ transform: `translate(${place!.x}px, ${place!.y}px)`, width: place!.w }}
          >
            {body}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
