"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CITY_POINTS } from "@/lib/data";
import { COLOMBIA_PATH, OUTLINE_VIEWBOX, project } from "@/lib/colombia-outline";

/** Cities on the hero map and the connections drawn between them. */
const CITIES = ["Barranquilla", "Medellín", "Bogotá", "Cali", "Bucaramanga", "Pereira"] as const;
const LINKS: [string, string][] = [
  ["Bogotá", "Medellín"],
  ["Bogotá", "Barranquilla"],
  ["Medellín", "Barranquilla"],
  ["Bogotá", "Bucaramanga"],
  ["Medellín", "Pereira"],
  ["Pereira", "Cali"],
  ["Bogotá", "Cali"],
  ["Bucaramanga", "Barranquilla"],
];

const LABEL_OFFSET: Record<string, [number, number, "start" | "end"]> = {
  Barranquilla: [10, -6, "start"],
  Medellín: [-10, -4, "end"],
  Bogotá: [10, 14, "start"],
  Cali: [-10, 4, "end"],
  Bucaramanga: [10, -4, "start"],
  Pereira: [-10, 10, "end"],
};

const pt = (c: string) => project(...CITY_POINTS[c]);

function arc(a: string, b: string) {
  const [x1, y1] = pt(a);
  const [x2, y2] = pt(b);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  // Bow each line sideways a little so the network reads as arcs, not a wireframe.
  const dx = x2 - x1;
  const dy = y2 - y1;
  const k = 0.18;
  return `M${x1},${y1} Q${mx - dy * k},${my + dx * k} ${x2},${y2}`;
}

export function HeroMap({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();

  return (
    <svg viewBox={OUTLINE_VIEWBOX} className={className} role="img" aria-label="Map of Colombia with lines connecting Barranquilla, Medellín, Bogotá, Cali, Bucaramanga and Pereira">
      <path d={COLOMBIA_PATH} fill="var(--surface)" stroke="var(--green)" strokeOpacity="0.55" strokeWidth="1.5" strokeLinejoin="round" />
      <g fill="none" stroke="var(--verde)" strokeWidth="2" strokeLinecap="round">
        {LINKS.map(([a, b], i) => (
          <motion.path
            key={`${a}-${b}`}
            d={arc(a, b)}
            initial={reduce ? { opacity: 0 } : { pathLength: 0, opacity: 0.9 }}
            animate={reduce ? { opacity: 0.85 } : { pathLength: 1, opacity: 0.85 }}
            transition={{ duration: reduce ? 0.6 : 1.4, delay: 0.5 + i * 0.22, ease: [0.4, 0, 0.2, 1] }}
          />
        ))}
      </g>
      {CITIES.map((c, i) => {
        const [x, y] = pt(c);
        const [ox, oy, anchor] = LABEL_OFFSET[c];
        return (
          <motion.g key={c} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 + i * 0.08, duration: 0.5 }}>
            <circle cx={x} cy={y} r="9" fill="var(--menta)" opacity="0.45" />
            <circle cx={x} cy={y} r="4.5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2" />
            <text x={x + ox} y={y + oy} textAnchor={anchor} fontSize="15" fill="var(--ink)" style={{ fontFamily: "var(--font-inter)" }}>
              {c}
            </text>
          </motion.g>
        );
      })}
    </svg>
  );
}
