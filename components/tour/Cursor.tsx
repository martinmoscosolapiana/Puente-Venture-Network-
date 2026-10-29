"use client";

import { animate, AnimatePresence, motion, useMotionValue } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const APPROACH = { dx: 26, dy: 20 }; // where the cursor appears, just beside its next target
const MOVE_S = 0.5;

/**
 * The recorded tour's cursor. It stays close to what it's about to click: when the next
 * target is far away it reappears just beside it, then makes a short, direct move (0.5 s).
 * After arriving it follows the element if the page shifts. With reduced motion it simply
 * appears on the target.
 */
export function Cursor({ target, clickKey, reduce }: { target: string | null; clickKey: number | null; reduce: boolean }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [visible, setVisible] = useState(false);
  const visibleRef = useRef(false);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  useEffect(() => {
    if (!target) {
      visibleRef.current = false;
      setVisible(false);
      return;
    }
    let raf = 0;
    let started = false;
    let arrived = false;
    let scrolled = false;
    const moves: { stop: () => void }[] = [];
    const tick = () => {
      const el = document.querySelector<HTMLElement>(`[data-tour="${target}"]`);
      if (el) {
        let r = el.getBoundingClientRect();
        // Scroll only if the element is off screen, and only as far as needed.
        if (!scrolled) {
          scrolled = true;
          if (r.top < 64 || r.bottom > window.innerHeight - 120) {
            el.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
            r = el.getBoundingClientRect();
          }
        }
        const tx = r.left + Math.min(r.width / 2, 60);
        const ty = r.top + Math.min(r.height / 2, 28);
        if (!started) {
          started = true;
          if (reduce) {
            x.set(tx);
            y.set(ty);
            arrived = true;
          } else {
            const far = Math.hypot(tx - x.get(), ty - y.get()) > 80;
            if (far || !visibleRef.current) {
              x.set(tx + APPROACH.dx);
              y.set(ty + APPROACH.dy);
            }
            moves.push(animate(x, tx, { duration: MOVE_S, ease: "easeOut" }));
            moves.push(animate(y, ty, { duration: MOVE_S, ease: "easeOut", onComplete: () => (arrived = true) }));
          }
          visibleRef.current = true;
          setVisible(true);
        } else if (arrived) {
          x.set(tx);
          y.set(ty);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      moves.forEach((m) => m.stop());
    };
  }, [target, reduce, x, y]);

  useEffect(() => {
    if (clickKey == null) return;
    const id = clickKey;
    setRipples((r) => [...r, { id, x: x.get(), y: y.get() }]);
    const timer = setTimeout(() => setRipples((r) => r.filter((p) => p.id !== id)), 500);
    return () => clearTimeout(timer);
  }, [clickKey, x, y]);

  return (
    <div className="pointer-events-none fixed inset-0 z-[70]" aria-hidden>
      <AnimatePresence>
        {ripples.map((p) => (
          <motion.span
            key={p.id}
            className="absolute h-7 w-7 rounded-full border border-clay/60 bg-clay/10"
            style={{ left: p.x - 14, top: p.y - 14 }}
            initial={{ scale: 0.6, opacity: 0.5 }}
            animate={{ scale: 1.3, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
          />
        ))}
      </AnimatePresence>
      <motion.div
        className="absolute left-0 top-0"
        style={{ x, y }}
        animate={{ opacity: visible ? 1 : 0, scale: ripples.length ? 0.94 : 1 }}
        transition={{ duration: 0.2 }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" className="-translate-x-[3px] -translate-y-[2px] drop-shadow">
          <path d="M4 2.5l15 9.2-6.6 1.4 3.8 7.2-2.7 1.4-3.8-7.2L4.6 19z" fill="#1b1a17" stroke="#fbf8f1" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      </motion.div>
    </div>
  );
}
