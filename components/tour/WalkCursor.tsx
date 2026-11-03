"use client";

import { animate, AnimatePresence, motion, useMotionValue } from "framer-motion";
import { forwardRef, useImperativeHandle, useRef, useState } from "react";

export interface CursorHandle {
  /** Wait for the element to exist and stop moving, then move to it. Resolves false if it never settles. */
  goTo: (target: string, signal: AbortSignal) => Promise<boolean>;
  click: () => Promise<void>;
  hide: () => void;
}

/** One spring for every cursor move (≈0.45 s, straight path). */
export const SPRING = { type: "spring" as const, stiffness: 300, damping: 30 };
/** Beyond this distance the cursor reappears next to the target instead of travelling. */
const FAR = 180;
const SETTLE_FRAMES = 8;

const frame = () => new Promise<number>((r) => requestAnimationFrame(r));

/**
 * The tour's cursor. It never aims at a moving target: it waits until the element exists, is on
 * screen (scrolling just enough if it isn't) and has kept the same position for several frames.
 * Only transform and opacity animate.
 */
export const WalkCursor = forwardRef<CursorHandle, { reduce: boolean; bottomInset: () => number }>(function WalkCursor({ reduce, bottomInset }, ref) {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const opacity = useMotionValue(0);
  const scale = useMotionValue(1);
  const shown = useRef(false);
  const [ripple, setRipple] = useState<{ id: number; x: number; y: number } | null>(null);

  const to = (mv: typeof x, v: number, opts: object) => new Promise<void>((res) => animate(mv, v, { ...opts, onComplete: res }));

  async function settle(target: string, signal: AbortSignal) {
    const t0 = performance.now();
    let last: DOMRect | null = null;
    let stable = 0;
    let scrolled = false;
    while (performance.now() - t0 < 3000) {
      await frame();
      if (signal.aborted) return null;
      const el = document.querySelector<HTMLElement>(`[data-tour="${target}"]`);
      if (!el || el.getClientRects().length === 0) {
        stable = 0;
        continue;
      }
      const r = el.getBoundingClientRect();
      // Visible means inside its scene's scroll area (or above the control bar if it has none).
      const box = el.closest("[data-scroll]")?.getBoundingClientRect();
      const top = box ? box.top : 0;
      const bottom = box ? Math.min(box.bottom, bottomInset()) : bottomInset();
      // Only visible things get clicked: bring it on screen first, just as far as needed.
      if (!scrolled && (r.top < top + 4 || r.bottom > bottom - 4)) {
        scrolled = true;
        el.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
        stable = 0;
        last = null;
        continue;
      }
      if (last && Math.abs(last.left - r.left) < 0.5 && Math.abs(last.top - r.top) < 0.5 && Math.abs(last.width - r.width) < 0.5) stable++;
      else stable = 0;
      last = r;
      if (stable >= SETTLE_FRAMES) return r;
    }
    return null;
  }

  useImperativeHandle(ref, () => ({
    async goTo(target, signal) {
      const r = await settle(target, signal);
      if (!r || signal.aborted) return false;
      const tx = r.left + Math.min(r.width / 2, 48);
      const ty = r.top + Math.min(r.height / 2, 22);
      if (reduce) {
        x.set(tx);
        y.set(ty);
        await to(opacity, 1, { duration: 0.15 });
        shown.current = true;
        return true;
      }
      const far = !shown.current || Math.hypot(tx - x.get(), ty - y.get()) > FAR;
      if (far) {
        // Reappear just beside the target, then a short straight move onto it.
        if (shown.current) await to(opacity, 0, { duration: 0.12 });
        x.set(tx + 22);
        y.set(ty + 18);
        await to(opacity, 1, { duration: 0.15 });
      }
      shown.current = true;
      await Promise.all([to(x, tx, SPRING), to(y, ty, SPRING)]);
      return !signal.aborted;
    },
    async click() {
      setRipple({ id: Date.now(), x: x.get(), y: y.get() });
      await to(scale, 0.9, { duration: 0.08 });
      await to(scale, 1, { duration: 0.12 });
    },
    hide() {
      shown.current = false;
      animate(opacity, 0, { duration: 0.15 });
    },
  }));

  return (
    <div className="pointer-events-none fixed inset-0 z-[70]" aria-hidden>
      <AnimatePresence>
        {ripple && (
          <motion.span
            key={ripple.id}
            className="absolute left-0 top-0 h-7 w-7 rounded-full border border-clay/60 bg-clay/10"
            style={{ x: ripple.x - 14, y: ripple.y - 14 }}
            initial={{ scale: 0.6, opacity: 0.5 }}
            animate={{ scale: 1.3, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            onAnimationComplete={() => setRipple(null)}
          />
        )}
      </AnimatePresence>
      <motion.div className="absolute left-0 top-0 will-change-transform" style={{ x, y, opacity, scale }}>
        <svg width="22" height="22" viewBox="0 0 24 24" className="-translate-x-[3px] -translate-y-[2px] drop-shadow">
          <path d="M4 2.5l15 9.2-6.6 1.4 3.8 7.2-2.7 1.4-3.8-7.2L4.6 19z" fill="#1b1a17" stroke="#fbf8f1" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      </motion.div>
    </div>
  );
});
