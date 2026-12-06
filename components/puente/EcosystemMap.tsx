"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { FUNDING_STAGES, LABELS, type FundingStage, type PStartup } from "@/lib/puente/model";
import { CITIES, SECTORS, type CityKey } from "@/lib/radar/data";
import { Icon, Tile } from "@/components/radar/ui";
import type { RadarMapHandle } from "@/components/radar/RadarMapGL";
import { track } from "@/lib/puente/track";
import { inputCls, useTx } from "./bits";
import { TrustLine } from "./TrustBadges";

// The map (MapLibre + tiles) only loads when it is shown.
const MapGL = dynamic(() => import("@/components/radar/RadarMapGL"), { ssr: false, loading: () => <div className="h-full w-full animate-pulse bg-niebla" /> });

const PRESETS: CityKey[] = ["bogota", "medellin", "cali", "barranquilla"];
export type JobFlags = Record<string, { noExperience: boolean; noEnglish: boolean }>;

export function EcosystemMap({ startups, flags }: { startups: PStartup[]; flags: JobFlags }) {
  const { tx, locale } = useTx();
  const map = useRef<RadarMapHandle>(null);
  const [city, setCity] = useState<CityKey | "">("");
  const [sector, setSector] = useState("");
  const [stage, setStage] = useState<FundingStage | "">("");
  const [investor, setInvestor] = useState("");
  const [hiring, setHiring] = useState(false);
  const [noExp, setNoExp] = useState(false);
  const [noEnglish, setNoEnglish] = useState(false);
  const [view, setView] = useState<"list" | "map">("list");
  const [selected, setSelected] = useState<string | null>(null);
  const used = useRef(new Set<string>());
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setDesktop(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  /** Record map_filter_used once per filter per visit. */
  const tracked = <T,>(filter: string, set: (v: T) => void) => (v: T) => {
    set(v);
    if (!used.current.has(filter)) {
      used.current.add(filter);
      track("map_filter_used", { filter });
    }
  };

  const investors = useMemo(() => [...new Set(startups.flatMap((s) => [...s.investors, ...s.accelerators]))].sort((a, b) => a.localeCompare(b)), [startups]);
  const sectors = useMemo(() => SECTORS.filter((x) => startups.some((s) => s.sector === x)), [startups]);
  const counts = useMemo(() => Object.fromEntries(startups.map((s) => [s.id, s.open_jobs])), [startups]);

  const list = useMemo(
    () =>
      startups
        .filter((s) => {
          if (city && s.city !== city) return false;
          if (sector && s.sector !== sector) return false;
          if (stage && s.funding_stage !== stage) return false;
          if (investor && !s.investors.includes(investor) && !s.accelerators.includes(investor)) return false;
          if (hiring && !s.hiring_now) return false;
          if (noExp && !flags[s.id]?.noExperience) return false;
          if (noEnglish && !flags[s.id]?.noEnglish) return false;
          return true;
        })
        .sort((a, b) => b.open_jobs - a.open_jobs || a.title.localeCompare(b.title)),
    [startups, flags, city, sector, stage, investor, hiring, noExp, noEnglish],
  );

  const pickCity = tracked<CityKey | "">("city", (k) => {
    setCity(k);
    if (k) map.current?.fly(CITIES[k].lng, CITIES[k].lat, 11);
    else map.current?.fly(-74.4, 6.6, 5.2);
  });
  const onMap = list.filter((s) => s.city !== "colombia").length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label={tx("Ciudad", "City")}>
        {(["", ...PRESETS] as const).map((k) => (
          <button
            key={k || "all"}
            type="button"
            onClick={() => pickCity(k)}
            aria-pressed={city === k}
            className={`rounded-full border px-4 py-2 text-sm font-medium ${city === k ? "border-verde bg-verde text-on-verde" : "border-line bg-paper text-ink hover:border-ink"}`}
          >
            {k ? CITIES[k].name : tx("Toda Colombia", "All of Colombia")}
          </button>
        ))}
      </div>

      <details className="rounded-2xl border border-line bg-paper p-4 lg:open:pb-4" open>
        <summary className="cursor-pointer text-sm font-semibold">{tx("Filtros", "Filters")}</summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <label className="text-sm">
            <span className="mb-1 block font-medium">{tx("Sector", "Sector")}</span>
            <select value={sector} onChange={(e) => tracked("sector", setSector)(e.target.value)} className={inputCls}>
              <option value="">{tx("Todos", "All")}</option>
              {sectors.map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">{tx("Etapa", "Stage")}</span>
            <select value={stage} onChange={(e) => tracked("stage", setStage)(e.target.value as FundingStage | "")} className={inputCls}>
              <option value="">{tx("Todas", "All")}</option>
              {FUNDING_STAGES.map((x) => (
                <option key={x} value={x}>
                  {LABELS.stage[x][locale]}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">{tx("Inversionista o aceleradora", "Investor or accelerator")}</span>
            <select value={investor} onChange={(e) => tracked("investor", setInvestor)(e.target.value)} className={inputCls}>
              <option value="">{tx("Todos", "All")}</option>
              {investors.map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {(
            [
              ["hiring", tx("Contratando ahora", "Hiring now"), hiring, setHiring],
              ["no_experience", tx("Contrata sin experiencia", "Hires without experience"), noExp, setNoExp],
              ["no_english", tx("No requiere inglés", "No English needed"), noEnglish, setNoEnglish],
            ] as const
          ).map(([key, label, value, set]) => (
            <label key={key} className="flex items-center gap-2">
              <input type="checkbox" checked={value} onChange={(e) => tracked(key, set)(e.target.checked)} className="h-5 w-5 accent-[var(--verde)]" />
              {label}
            </label>
          ))}
        </div>
      </details>

      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted" aria-live="polite">
          {list.length === 1 ? tx("1 startup", "1 startup") : tx(`${list.length} startups`, `${list.length} startups`)}
          {list.length !== onMap && tx(` · ${onMap} en el mapa`, ` · ${onMap} on the map`)}
        </p>
        <div className="flex rounded-full border border-line bg-paper p-1 lg:hidden" role="group" aria-label={tx("Vista", "View")}>
          {(["list", "map"] as const).map((v) => (
            <button key={v} type="button" onClick={() => setView(v)} aria-pressed={view === v} className={`rounded-full px-4 py-1.5 text-sm font-medium ${view === v ? "bg-ink text-paper" : "text-ink"}`}>
              {v === "list" ? tx("Lista", "List") : tx("Mapa", "Map")}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,26rem)_1fr]">
        <ul className={`space-y-2 lg:max-h-[70vh] lg:overflow-y-auto lg:pr-1 ${view === "map" ? "hidden lg:block" : ""}`}>
          {list.map((s) => (
            <li key={s.id}>
              <Link
                href={`/startups/${s.id}`}
                onFocus={() => setSelected(s.id)}
                onMouseEnter={() => setSelected(s.id)}
                className={`flex items-start gap-3 rounded-2xl border bg-paper p-3 hover:border-ink ${selected === s.id ? "border-verde" : "border-line"}`}
              >
                <Tile s={s} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-ink">{s.title}</span>
                  <span className="block text-xs text-muted">
                    {s.sector} · {CITIES[s.city]?.name}
                  </span>
                  <TrustLine s={s} />
                </span>
                {s.hiring_now && (
                  <span className="shrink-0 rounded-full bg-green-soft px-2 py-0.5 text-xs font-semibold text-verde">
                    {s.open_jobs === 1 ? tx("1 empleo", "1 job") : tx(`${s.open_jobs} empleos`, `${s.open_jobs} jobs`)}
                  </span>
                )}
              </Link>
            </li>
          ))}
          {list.length === 0 && (
            <li className="rounded-2xl border border-dashed border-line bg-paper p-6 text-center text-sm text-muted">
              {startups.length ? tx("Ninguna startup coincide con esos filtros.", "No startups match those filters.") : tx("Estamos revisando las primeras startups.", "We're reviewing the first startups.")}
            </li>
          )}
        </ul>
        <div className={`relative h-[65vh] overflow-hidden rounded-2xl border border-line lg:h-[70vh] ${view === "list" ? "hidden lg:block" : ""}`}>
          {(desktop || view === "map") && <MapGL
            ref={map}
            startups={list}
            counts={counts}
            rolesLabel={tx("empleos verificados", "verified jobs")}
            selected={selected}
            onSelect={(s) => {
              setSelected(s.id);
              map.current?.fly(s.lng, s.lat, 12.5);
            }}
          />}
          {selected && (() => {
            const s = list.find((x) => x.id === selected);
            return s ? (
              <Link href={`/startups/${s.id}`} className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-2xl bg-paper p-3 shadow-xl ring-1 ring-line">
                <Tile s={s} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{s.title}</span>
                  <TrustLine s={s} />
                </span>
                <Icon name="arrow" className="h-4 w-4" />
              </Link>
            ) : null;
          })()}
        </div>
      </div>
    </div>
  );
}
