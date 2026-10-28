"use client";

import { AnimatePresence, motion, useSpring } from "framer-motion";
import { useEffect, useRef, useState } from "react";

/**
 * The fake cursor. It glides to the element marked data-tour={target}, re-measuring every
 * frame so it follows things that move (a map flying, a list expanding). With reduced motion
 * it fades to each target instead of travelling.
 */
export function Cursor({ target, clickKey, reduce }: { target: string | null; clickKey: number | null; reduce: boolean }) {
  const x = useSpring(typeof window === "undefined" ? 0 : window.innerWidth / 2, { stiffness: 70, damping: 18, mass: 0.9 });
  const y = useSpring(typeof window === "undefined" ? 0 : window.innerHeight / 2, { stiffness: 70, damping: 18, mass: 0.9 });
  const [visible, setVisible] = useState(false);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const scrolledFor = useRef<string | null>(null);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const el = target ? document.querySelector<HTMLElement>(`[data-tour="${target}"]`) : null;
      if (el) {
        if (scrolledFor.current !== target) {
          scrolledFor.current = target;
          el.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
        }
        const r = el.getBoundingClientRect();
        const tx = r.left + Math.min(r.width / 2, 60);
        const ty = r.top + Math.min(r.height / 2, 28);
        if (reduce) {
          x.jump(tx);
          y.jump(ty);
        } else {
          x.set(tx);
          y.set(ty);
        }
        setVisible(true);
      } else if (!target) {
        setVisible(false);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, reduce, x, y]);

  useEffect(() => {
    if (clickKey == null) return;
    const id = clickKey;
    setRipples((r) => [...r, { id, x: x.get(), y: y.get() }]);
    const timer = setTimeout(() => setRipples((r) => r.filter((p) => p.id !== id)), 700);
    return () => clearTimeout(timer);
  }, [clickKey, x, y]);

  return (
    <div className="pointer-events-none fixed inset-0 z-[70]" aria-hidden>
      <AnimatePresence>
        {ripples.map((p) => (
          <motion.span
            key={p.id}
            className="absolute h-10 w-10 rounded-full border-2 border-clay bg-clay/20"
            style={{ left: p.x - 20, top: p.y - 20 }}
            initial={{ scale: 0.3, opacity: 0.9 }}
            animate={{ scale: 1.6, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        ))}
      </AnimatePresence>
      <motion.div
        className="absolute left-0 top-0"
        style={{ x, y }}
        animate={{ opacity: visible ? 1 : 0, scale: clickKey != null && ripples.length ? 0.88 : 1 }}
        transition={{ duration: reduce ? 0.4 : 0.2 }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" className="-translate-x-[3px] -translate-y-[2px] drop-shadow-md">
          <path d="M4 2.5l15 9.2-6.6 1.4 3.8 7.2-2.7 1.4-3.8-7.2L4.6 19z" fill="#1b1a17" stroke="#fbf8f1" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      </motion.div>
    </div>
  );
}
