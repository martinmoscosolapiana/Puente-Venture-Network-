"use client";

import { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import MapGL, { Marker, NavigationControl, type MapRef } from "react-map-gl/maplibre";
import { useTheme } from "@/components/ThemeToggle";
import { SECTOR_COLOR, jobsFor, type Startup } from "@/lib/radar/data";

const STYLES = {
  light: "https://tiles.openfreemap.org/styles/positron",
  dark: "https://tiles.openfreemap.org/styles/dark",
};

export type RadarMapHandle = { fly: (lng: number, lat: number, zoom: number) => void };

/** Startups as round monogram markers, labelled once you zoom in. */
/** `counts` overrides the open-role numbers (the public map passes verified jobs only). */
const RadarMapGL = forwardRef<RadarMapHandle, { startups: Startup[]; selected: string | null; onSelect: (s: Startup) => void; counts?: Record<string, number>; rolesLabel?: string }>(function RadarMapGL({ startups, selected, onSelect, counts, rolesLabel = "open roles" }, ref) {
  const theme = useTheme();
  const map = useRef<MapRef>(null);
  useImperativeHandle(ref, () => ({ fly: (lng, lat, zoom) => map.current?.flyTo({ center: [lng, lat], zoom, duration: 1200 }) }), []);
  const roles = useMemo(() => new Map(startups.map((s) => [s.id, counts ? (counts[s.id] ?? 0) : jobsFor(s.id).length])), [startups, counts]);

  return (
    <MapGL
      ref={map}
      initialViewState={{ longitude: -74.4, latitude: 6.6, zoom: 5.2 }}
      mapStyle={STYLES[theme]}
      style={{ width: "100%", height: "100%" }}
      dragRotate={false}
      attributionControl={{ compact: false }}
    >
      <NavigationControl position="bottom-right" showCompass={false} />
      {startups.filter((s) => s.city !== "colombia").map((s) => {
        const on = selected === s.id;
        const hiring = (roles.get(s.id) ?? 0) > 0;
        return (
          <Marker key={s.id} longitude={s.lng} latitude={s.lat} anchor="center" style={{ zIndex: on ? 20 : s.featured ? 10 : 1 }}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(s);
              }}
              aria-label={`${s.title}, ${s.sector}${hiring ? `, ${roles.get(s.id)} ${rolesLabel}` : ""}`}
              aria-pressed={on}
              className="group relative flex flex-col items-center"
            >
              <span className={`pointer-events-none absolute bottom-full mb-1 whitespace-nowrap rounded-md bg-paper/90 px-1.5 py-0.5 text-[11px] font-semibold text-ink shadow transition-opacity ${on ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}>
                {s.title}
              </span>
              <span
                className={`relative flex h-11 w-11 items-center justify-center rounded-full border-[3px] font-display text-xs font-bold text-white shadow-lg transition-transform group-hover:scale-110 ${on ? "scale-125 border-sol" : "border-paper"}`}
                style={{ background: s.logo ? "#fff" : SECTOR_COLOR[s.sector] }}
              >
                {s.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element -- small local PNGs
                  <img src={s.logo} alt="" className="h-full w-full rounded-full object-contain p-1.5" />
                ) : (
                  s.initials
                )}
                {hiring && <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-paper bg-emerald-500" />}
              </span>
            </button>
          </Marker>
        );
      })}
    </MapGL>
  );
});

export default RadarMapGL;
