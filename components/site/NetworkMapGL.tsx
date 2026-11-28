"use client";

import { useMemo } from "react";
import MapGL, { Marker, NavigationControl } from "react-map-gl/maplibre";
import type { ExamplePin } from "@/content/network-examples";
import { fanOffsets } from "@/lib/fan";
import { useTheme } from "@/components/ThemeToggle";
import { useI18n } from "@/lib/i18n";

const STYLES = {
  light: "https://tiles.openfreemap.org/styles/positron",
  dark: "https://tiles.openfreemap.org/styles/dark",
};

export const PIN_COLOR: Record<ExamplePin["kind"], string> = {
  founder: "#0B5D3B",
  diaspora: "#08442B",
  investor: "#6B7C73",
};

/** The public example map. Two fingers to move on phones, so the page still scrolls. */
export default function NetworkMapGL({ pins, selected, onSelect }: { pins: ExamplePin[]; selected: string | null; onSelect: (p: ExamplePin) => void }) {
  const { pick } = useI18n();
  const theme = useTheme();
  const offsets = useMemo(() => fanOffsets(pins, (p) => p.city), [pins]);

  return (
    <MapGL
      initialViewState={{ longitude: -74.6, latitude: 6.4, zoom: 4.6 }}
      mapStyle={STYLES[theme]}
      style={{ width: "100%", height: "100%" }}
      dragRotate={false}
      cooperativeGestures
      attributionControl={{ compact: false }}
    >
      <NavigationControl position="bottom-right" showCompass={false} />
      {pins.map((p) => {
        const on = selected === p.id;
        const label = p.from ? `${pick(p.role)} · ${pick(p.from)} → ${p.city}` : `${pick(p.role)} · ${p.city}`;
        return (
          <Marker key={p.id} longitude={p.lng} latitude={p.lat} anchor="center" offset={offsets.get(p)}>
            <button
              type="button"
              aria-label={label}
              aria-pressed={on}
              title={label}
              onClick={(e) => {
                e.stopPropagation();
                onSelect(p);
              }}
              className={`flex h-6 w-6 items-center justify-center rounded-full border-2 border-white shadow-lg transition-transform hover:scale-110 focus-visible:scale-110 ${on ? "ring-4 ring-menta" : ""}`}
              style={{ background: PIN_COLOR[p.kind] }}
            >
              {p.kind === "diaspora" ? (
                <svg viewBox="0 0 20 20" className="h-3 w-3 text-menta" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                  <circle cx="10" cy="10" r="7" />
                  <path d="M3 10h14M10 3c2.5 2.6 2.5 11.4 0 14M10 3c-2.5 2.6-2.5 11.4 0 14" />
                </svg>
              ) : (
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
              )}
            </button>
          </Marker>
        );
      })}
    </MapGL>
  );
}
