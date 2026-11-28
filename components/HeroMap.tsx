"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useId } from "react";
import { COLOMBIA_PATH, project } from "@/lib/colombia-outline";
import { CITY_POINTS } from "@/lib/data";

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
  Barranquilla: [14, 24, "start"],
  Medellín: [-14, -6, "end"],
  Bogotá: [14, 22, "start"],
  Cali: [-14, 6, "end"],
  Bucaramanga: [14, 4, "start"],
  Pereira: [-14, 16, "end"],
};

/**
 * "Colombia → the world": the destinations sit above the map (not to scale), each reached by an
 * arc from a Colombian city. Positions are in the same coordinate space as the outline.
 */
const WORLD: { city: string; from: string; at: [number, number]; label: { en: string; es: string } }[] = [
  { city: "miami", from: "Medellín", at: [60, -80], label: { en: "Miami", es: "Miami" } },
  { city: "newyork", from: "Bogotá", at: [262, -128], label: { en: "New York", es: "Nueva York" } },
  { city: "london", from: "Bogotá", at: [480, -96], label: { en: "London", es: "Londres" } },
  { city: "madrid", from: "Medellín", at: [580, 40], label: { en: "Madrid", es: "Madrid" } },
];

const VIEWBOX = "-20 -170 680 860";

/* Lines draw in with the .draw-line CSS animation (globals.css), so their final state never depends on JavaScript. */

const pt = (c: string) => project(...CITY_POINTS[c]);

/** A gently bowed line between two Colombian cities. */
function arc(a: string, b: string) {
  const [x1, y1] = pt(a);
  const [x2, y2] = pt(b);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const k = 0.18;
  return `M${x1},${y1} Q${mx - dy * k},${my + dx * k} ${x2},${y2}`;
}

/** A high arc from a city out to a destination above the map. */
function worldArc(from: string, [x2, y2]: [number, number]) {
  const [x1, y1] = pt(from);
  const cx = (x1 + x2) / 2 - 40;
  const cy = Math.min(y1, y2) - 120;
  return `M${x1},${y1} Q${cx},${cy} ${x2},${y2}`;
}

export function HeroMap({ className = "", locale = "en" }: { className?: string; locale?: "en" | "es" }) {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const names = WORLD.map((w) => w.label[locale]).join(", ");
  const aria =
    locale === "es"
      ? `Mapa de Colombia con conexiones entre Barranquilla, Medellín, Bogotá, Cali, Bucaramanga y Pereira, y arcos hacia ${names}`
      : `Map of Colombia with connections between Barranquilla, Medellín, Bogotá, Cali, Bucaramanga and Pereira, and arcs out to ${names}`;
  const domesticEnd = 0.5 + LINKS.length * 0.18;

  return (
    <svg viewBox={VIEWBOX} className={className} role="img" aria-label={aria}>
      <path d={COLOMBIA_PATH} fill="var(--niebla)" stroke="var(--verde)" strokeOpacity="0.55" strokeWidth="1.5" strokeLinejoin="round" />

      {/* Connections inside Colombia */}
      <g fill="none" stroke="var(--verde)" strokeWidth="2.8" strokeLinecap="round">
        {LINKS.map(([a, b], i) => (
          <path key={`${a}-${b}`} d={arc(a, b)} className="draw-line" opacity="0.85" style={{ animationDelay: `${0.5 + i * 0.18}s`, animationDuration: "1.1s" }} />
        ))}
      </g>

      {/* Colombia → the world */}
      {WORLD.map((w, i) => {
        const d = worldArc(w.from, w.at);
        const pathId = `${uid}-w-${w.city}`;
        const delay = domesticEnd + i * 0.35;
        const label = w.label[locale];
        const width = label.length * 13 + 30;
        return (
          <g key={w.city}>
            <path
              id={pathId}
              d={d}
              fill="none"
              stroke="var(--verde)"
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.75"
              className="draw-line"
              style={{ animationDelay: `${delay}s`, animationDuration: "1.3s" }}
            />
            {!reduce && (
              <circle r="7" fill="var(--sol)" stroke="var(--on-sol)" strokeWidth="1.5" opacity="0">
                <animate attributeName="opacity" from="0" to="1" begin={`${delay + 1.3}s`} dur="0.01s" fill="freeze" />
                <animateMotion dur="3.2s" repeatCount="indefinite" begin={`${delay + 1.3}s`} rotate="auto">
                  <mpath href={`#${pathId}`} />
                </animateMotion>
              </circle>
            )}
            <motion.g initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: delay + (reduce ? 0.2 : 1.1), duration: 0.4 }}>
              <rect x={w.at[0] - width / 2} y={w.at[1] - 44} width={width} height="36" rx="18" fill="var(--sol)" />
              <text x={w.at[0]} y={w.at[1] - 19.5} textAnchor="middle" fontSize="21" fontWeight="700" fill="var(--on-sol)" style={{ fontFamily: "var(--font-inter)" }}>
                {label}
              </text>
              <circle cx={w.at[0]} cy={w.at[1]} r="6" fill="var(--sol)" stroke="var(--on-sol)" strokeWidth="1.5" />
            </motion.g>
          </g>
        );
      })}

      {/* Cities, with a pulse */}
      {CITIES.map((c, i) => {
        const [x, y] = pt(c);
        const [ox, oy, anchor] = LABEL_OFFSET[c];
        return (
          <motion.g key={c} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 + i * 0.08, duration: 0.5 }}>
            <circle cx={x} cy={y} r="9" fill="var(--verde)" className="pulse-node" style={{ animationDelay: `${i * 0.4}s` }} aria-hidden />
            <circle cx={x} cy={y} r="7" fill="var(--paper)" stroke="var(--verde)" strokeWidth="3" />
            <text x={x + ox} y={y + oy} textAnchor={anchor} fontSize="21" fontWeight="600" fill="var(--ink)" style={{ fontFamily: "var(--font-inter)" }}>
              {c}
            </text>
          </motion.g>
        );
      })}
    </svg>
  );
}
