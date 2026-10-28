"use client";

import { motion } from "framer-motion";
import { COLOMBIA_PATH, OUTLINE_VIEWBOX, project } from "@/lib/colombia-outline";

export interface MiniMapPoint {
  id: string;
  lng: number;
  lat: number;
  label: string;
  highlight: boolean;
}

/** A small outline map. Highlighted points glow; the rest stay quiet. */
export function MiniMap({ points, lit, home }: { points: MiniMapPoint[]; lit: boolean; home?: { lng: number; lat: number } }) {
  return (
    <svg viewBox={OUTLINE_VIEWBOX} className="h-full w-full" role="img" aria-label="Map of Colombia with highlighted startups">
      <path d={COLOMBIA_PATH} fill="var(--paper)" stroke="var(--green)" strokeOpacity="0.5" strokeWidth="2" />
      {home && (
        <g>
          <circle cx={project(home.lng, home.lat)[0]} cy={project(home.lng, home.lat)[1]} r="7" fill="var(--green)" />
          <circle cx={project(home.lng, home.lat)[0]} cy={project(home.lng, home.lat)[1]} r="14" fill="none" stroke="var(--green)" strokeWidth="2" opacity="0.5" />
        </g>
      )}
      {points.map((p, i) => {
        const [x, y] = project(p.lng, p.lat);
        const on = lit && p.highlight;
        return (
          <g key={p.id}>
            <motion.circle
              cx={x}
              cy={y}
              initial={false}
              animate={{ r: on ? 26 : 0, opacity: on ? 0.22 : 0 }}
              transition={{ delay: on ? i * 0.15 : 0, duration: 0.6 }}
              fill="var(--clay)"
            />
            <motion.circle
              cx={x}
              cy={y}
              r="8"
              initial={false}
              animate={{ fill: on ? "var(--clay)" : "var(--muted)", opacity: p.highlight ? 1 : 0.45 }}
              transition={{ delay: on ? i * 0.15 : 0, duration: 0.4 }}
              stroke="var(--paper)"
              strokeWidth="3"
            />
          </g>
        );
      })}
    </svg>
  );
}
