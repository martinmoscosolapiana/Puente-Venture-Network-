"use client";

import { useMemo } from "react";
import MapGL, { Marker, NavigationControl } from "react-map-gl/maplibre";
import { SECTOR_COLOR, SectorIcon } from "@/components/brand/Brand";
import { useTheme } from "@/components/ThemeToggle";
import { fanOffsets } from "@/lib/fan";
import { useI18n } from "@/lib/i18n";
import type { Deal, InvestorPublic, StartupPublic } from "@/types";

const STYLES = {
  light: "https://tiles.openfreemap.org/styles/positron",
  dark: "https://tiles.openfreemap.org/styles/dark",
};

export type Pin =
  | { kind: "startup"; id: string; m: StartupPublic }
  | { kind: "investor" | "diaspora"; id: string; m: InvestorPublic }
  | { kind: "deal"; id: string; d: Deal };

const pos = (p: Pin) =>
  p.kind === "deal"
    ? { lng: p.d.lng!, lat: p.d.lat!, city: p.d.city }
    : { lng: p.m.lng, lat: p.m.lat, city: p.kind === "diaspora" ? (p.m.homeCity ?? p.m.city) : p.m.city };

/**
 * The public network map: the same pins as the app (startups by sector, investors in Colombia,
 * diaspora mentors at their home city, verified public deals). Public fields only. Two fingers to
 * move on phones, so the page still scrolls.
 */
export default function NetworkMapGL({ pins, selected, onSelect }: { pins: Pin[]; selected: string | null; onSelect: (p: Pin) => void }) {
  const { t } = useI18n();
  const theme = useTheme();
  const offsets = useMemo(() => fanOffsets(pins, (p) => pos(p).city), [pins]);

  const name = (p: Pin) => (p.kind === "deal" ? p.d.startup : p.m.name);
  const label = (p: Pin) =>
    p.kind === "startup"
      ? t(`sectors.${p.m.sector}`)
      : p.kind === "deal"
        ? t("site.network.legendDeals")
        : p.kind === "diaspora"
          ? t("site.network.legendDiaspora")
          : t(`investorKinds.${p.m.kind}`);

  return (
    <MapGL
      initialViewState={{ longitude: -74.6, latitude: 6.4, zoom: 4.6 }}
      mapStyle={STYLES[theme]}
      style={{ width: "100%", height: "100%" }}
      dragRotate={false}
      cooperativeGestures
      attributionControl={{ compact: true }}
    >
      <NavigationControl position="bottom-right" showCompass={false} />
      {pins.map((p) => {
        const { lng, lat, city } = pos(p);
        const on = selected === p.id;
        const shape = p.kind === "startup" ? "h-7 w-7 rounded-full" : p.kind === "diaspora" ? "h-6 w-6 rounded-full" : "h-6 w-6 rotate-45 rounded-md";
        const color = p.kind === "startup" ? SECTOR_COLOR[p.m.sector] : p.kind === "investor" ? "var(--green)" : p.kind === "diaspora" ? "var(--ochre)" : "#1b1a17";
        return (
          <Marker key={p.id} longitude={lng} latitude={lat} anchor="center" offset={offsets.get(p)}>
            {/* Tooltip on hover or keyboard focus: name, type and city only. */}
            <div className="group relative">
              <button
                type="button"
                aria-label={`${name(p)} · ${label(p)} · ${city}`}
                aria-pressed={on}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(p);
                }}
                className={`flex items-center justify-center border-2 border-white text-white shadow-lg transition-transform hover:scale-110 focus-visible:scale-110 ${shape} ${on ? "ring-4 ring-maiz" : ""}`}
                style={{ background: color }}
              >
                {p.kind === "startup" ? (
                  <SectorIcon sector={p.m.sector} className="h-3.5 w-3.5" />
                ) : p.kind === "diaspora" ? (
                  <svg viewBox="0 0 20 20" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                    <circle cx="10" cy="10" r="7" />
                    <path d="M3 10h14M10 3c2.5 2.6 2.5 11.4 0 14M10 3c-2.5 2.6-2.5 11.4 0 14" />
                  </svg>
                ) : p.kind === "investor" ? (
                  <svg viewBox="0 0 20 20" className="h-3 w-3 -rotate-45" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <path d="M3 7h14v9H3zM7 7V5h6v2" />
                  </svg>
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                )}
              </button>
              <span
                role="tooltip"
                className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 w-max max-w-[14rem] -translate-x-1/2 rounded-xl border border-line bg-surface px-3 py-2 text-left opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100"
              >
                <span className="block text-sm font-semibold text-ink">{name(p)}</span>
                <span className="block text-xs text-muted">
                  {label(p)} · {city}
                </span>
              </span>
            </div>
          </Marker>
        );
      })}
    </MapGL>
  );
}
