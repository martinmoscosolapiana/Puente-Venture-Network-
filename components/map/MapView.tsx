"use client";

import { animate, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import MapGL, { Layer, Marker, NavigationControl, Popup, Source, type MapLayerMouseEvent, type MapRef } from "react-map-gl/maplibre";
import { useTheme } from "@/components/ThemeToggle";
import { memberCity, verifiedDeals } from "@/lib/data";
import { useDirectory } from "@/lib/directory";
import { compactUSD } from "@/lib/format";
import { coverageLines, gapDistricts, linesAtProgress } from "@/lib/geo";
import { useI18n } from "@/lib/i18n";
import type { MemberPublic, MemberType, Sector, Stage } from "@/types";

export interface Layers {
  deals: boolean;
  members: boolean;
  gap: boolean;
  lines: boolean;
}

export interface Filters {
  type: MemberType | "all";
  sector: Sector | "all";
  stage: Stage | "all";
  city: string | "all";
}

export type Selection = { kind: "member" | "deal"; id: string };

export type Focus = "colombia" | "medellin" | "bogota";

const VIEWS: Record<Focus, { longitude: number; latitude: number; zoom: number }> = {
  colombia: { longitude: -74.6, latitude: 6.6, zoom: 4.9 },
  medellin: { longitude: -75.585, latitude: 6.245, zoom: 11.3 },
  bogota: { longitude: -74.1, latitude: 4.64, zoom: 10.6 },
};

const STYLES = {
  light: "https://tiles.openfreemap.org/styles/positron",
  dark: "https://tiles.openfreemap.org/styles/dark",
};

export const TYPE_COLOR: Record<MemberType, string> = {
  startup: "var(--clay)",
  investor: "var(--green)",
  incubator: "var(--ochre)",
};

export const DEFAULT_FILTERS: Filters = { type: "all", sector: "all", stage: "all", city: "all" };

export function memberMatches(m: MemberPublic, f: Filters) {
  if (f.type !== "all" && m.type !== f.type) return false;
  if (f.city !== "all" && memberCity(m) !== f.city) return false;
  const sectors = m.type === "startup" ? [m.sector] : m.type === "investor" ? m.sectors : m.sectorFocus;
  const stages = m.type === "startup" ? [m.stage] : m.type === "investor" ? m.stages : m.stageFocus;
  if (f.sector !== "all" && !sectors.includes(f.sector)) return false;
  if (f.stage !== "all" && !stages.includes(f.stage)) return false;
  return true;
}

/** Pins in the same city fan out in a small ring so none hides another. */
function fanOffsets<T>(items: T[], key: (x: T) => string, radius: number) {
  const groups = new Map<string, T[]>();
  items.forEach((x) => groups.set(key(x), [...(groups.get(key(x)) ?? []), x]));
  const out = new Map<T, [number, number]>();
  groups.forEach((g) =>
    g.forEach((x, i) => {
      if (g.length === 1) return out.set(x, [0, 0]);
      const a = (i / g.length) * Math.PI * 2 - Math.PI / 2;
      const r = radius + g.length * 1.5;
      out.set(x, [Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r)]);
    }),
  );
  return out;
}

interface MapViewProps {
  layers: Layers;
  filters?: Filters;
  selected?: Selection | null;
  onSelect?: (s: Selection | null) => void;
  /** Controlled line-drawing progress (0–1). When omitted, lines draw once on load. */
  lineProgress?: number;
  focus?: Focus;
  className?: string;
  /** Called once the map and its first tiles have loaded. */
  onReady?: () => void;
}

export default function MapView({ layers, filters = DEFAULT_FILTERS, selected, onSelect, lineProgress, focus = "colombia", className = "", onReady }: MapViewProps) {
  const { t, locale } = useI18n();
  const theme = useTheme();
  const reduce = useReducedMotion();
  const mapRef = useRef<MapRef>(null);
  const [loaded, setLoaded] = useState(false);
  const [ownProgress, setOwnProgress] = useState(0);
  const [district, setDistrict] = useState<{ lng: number; lat: number; props: Record<string, unknown> } | null>(null);

  // Draw the coverage lines once the map is ready (unless a parent controls them).
  useEffect(() => {
    if (lineProgress !== undefined || !loaded || !layers.lines) return;
    if (reduce) return setOwnProgress(1);
    const c = animate(0, 1, { duration: 2.6, ease: [0.4, 0, 0.2, 1], onUpdate: setOwnProgress });
    return () => c.stop();
  }, [lineProgress, loaded, layers.lines, reduce]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded) return;
    const v = VIEWS[focus];
    map.jumpTo({ center: [v.longitude, v.latitude], zoom: v.zoom });
  }, [focus, loaded, reduce]);

  const { pub, allPublic } = useDirectory();
  const progress = lineProgress ?? ownProgress;
  const allLines = useMemo(() => coverageLines(pub.investors, pub.startups), [pub]);
  const lines = useMemo(() => linesAtProgress(allLines, progress), [allLines, progress]);
  const gap = useMemo(() => gapDistricts(pub.startups), [pub]);

  const visibleMembers = useMemo(() => allPublic.filter((m) => memberMatches(m, filters)), [allPublic, filters]);
  const memberOffsets = useMemo(() => fanOffsets(visibleMembers, memberCity, 12), [visibleMembers]);
  const dealOffsets = useMemo(() => fanOffsets(verifiedDeals, (d) => d.city, 16), []);

  const onClick = (e: MapLayerMouseEvent) => {
    const f = e.features?.[0];
    if (f && layers.gap) setDistrict({ lng: e.lngLat.lng, lat: e.lngLat.lat, props: f.properties ?? {} });
    else setDistrict(null);
    onSelect?.(null);
  };

  return (
    <div className={`relative ${className}`}>
      <MapGL
        ref={mapRef}
        initialViewState={VIEWS[focus]}
        mapStyle={STYLES[theme]}
        onLoad={() => {
          setLoaded(true);
          onReady?.();
        }}
        interactiveLayerIds={layers.gap ? ["gap-fill"] : []}
        onClick={onClick}
        attributionControl={{ compact: true }}
        style={{ width: "100%", height: "100%" }}
        dragRotate={false}
        cooperativeGestures={false}
      >
        <NavigationControl position="bottom-right" showCompass={false} />

        {layers.gap && (
          <Source id="gap" type="geojson" data={gap}>
            <Layer
              id="gap-fill"
              type="fill"
              paint={{
                "fill-color": ["match", ["get", "category"], "gap", "#b0532c", "capital", "#1f4d3a", "#888"],
                "fill-opacity": ["match", ["get", "category"], "gap", 0.42, "capital", 0.45, 0.04],
              }}
            />
            <Layer id="gap-line" type="line" paint={{ "line-color": theme === "dark" ? "#74ad8e" : "#1f4d3a", "line-opacity": 0.45, "line-width": 0.8 }} />
          </Source>
        )}

        {layers.lines && (
          <Source id="lines" type="geojson" data={lines}>
            <Layer
              id="lines"
              type="line"
              layout={{ "line-cap": "round" }}
              paint={{ "line-color": theme === "dark" ? "#dc7b4f" : "#b0532c", "line-width": 1.6, "line-opacity": 0.7 }}
            />
          </Source>
        )}

        {layers.deals &&
          verifiedDeals.map((d) => (
            <Marker key={d.id} longitude={d.lng!} latitude={d.lat!} anchor="center" offset={dealOffsets.get(d)}>
              <button
                type="button"
                aria-label={`${d.startup}, ${d.roundType ?? ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect?.({ kind: "deal", id: d.id });
                }}
                className={`block h-3 w-3 rotate-45 border-2 border-paper bg-ink shadow transition-transform hover:scale-125 ${
                  selected?.id === d.id ? "scale-150" : ""
                }`}
              />
            </Marker>
          ))}

        {layers.members &&
          visibleMembers.map((m) => (
            <Marker key={m.id} longitude={m.lng} latitude={m.lat} anchor="center" offset={memberOffsets.get(m)}>
              <button
                type="button"
                data-tour={`member-${m.id}`}
                aria-label={m.name}
                onClick={(e) => {
                  e.stopPropagation();
                  setDistrict(null);
                  onSelect?.({ kind: "member", id: m.id });
                }}
                className={`block rounded-full border-2 border-paper shadow-md transition-transform hover:scale-125 ${
                  selected?.id === m.id ? "h-5 w-5 ring-2 ring-ink" : "h-3.5 w-3.5"
                }`}
                style={{ background: TYPE_COLOR[m.type] }}
              />
            </Marker>
          ))}

        {district && (
          <Popup longitude={district.lng} latitude={district.lat} onClose={() => setDistrict(null)} closeButton={false} maxWidth="240px">
            <div className="text-ink">
              <p className="font-semibold">{String(district.props.name)}</p>
              <p className="text-xs text-muted">{String(district.props.city)}</p>
              <p className="mt-1 text-xs">{t("map.gapDistrictStartups", { n: Number(district.props.startups) })}</p>
              <p className="text-xs">
                {Number(district.props.capital) > 0
                  ? t("map.gapDistrictCapital", { amount: compactUSD(Number(district.props.capital), locale) })
                  : t("map.gapDistrictNoCapital")}
              </p>
            </div>
          </Popup>
        )}
      </MapGL>
    </div>
  );
}
