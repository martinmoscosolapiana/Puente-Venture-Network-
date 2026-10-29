"use client";

import { AnimatePresence, motion } from "framer-motion";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DealDetails } from "@/components/map/DealDetails";
import { MapLegend } from "@/components/map/MapLegend";
import { MemberDetails } from "@/components/map/MemberDetails";
import { DEFAULT_FILTERS, type Filters, type Layers, type Selection } from "@/components/map/MapView";
import { memberCity, SECTORS, STAGES, verifiedDeals } from "@/lib/data";
import { useDemo } from "@/lib/demo";
import { memberViewById, useDirectory } from "@/lib/directory";
import { useI18n } from "@/lib/i18n";

const MapView = dynamic(() => import("@/components/map/MapView"), { ssr: false, loading: () => <div className="h-full w-full bg-surface" /> });

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <label className="block text-sm">
      <span className="text-xs text-muted">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full rounded-lg border border-line bg-paper px-2 py-1.5 text-sm">
        {options.map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
    </label>
  );
}

export default function MapPage() {
  const { t } = useI18n();
  const demo = useDemo();
  const router = useRouter();
  const [layers, setLayers] = useState<Layers>({ deals: true, members: true, gap: false, lines: true });
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [selected, setSelected] = useState<Selection | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);

  const { allPublic, members } = useDirectory();
  const memberCities = Array.from(new Set(allPublic.map(memberCity))).sort((a, b) => a.localeCompare(b, "es"));
  const member = selected?.kind === "member" ? allPublic.find((m) => m.id === selected.id) : undefined;
  const deal = selected?.kind === "deal" ? verifiedDeals.find((d) => d.id === selected.id) : undefined;
  const setF = (k: keyof Filters) => (v: string) => setFilters((f) => ({ ...f, [k]: v }) as Filters);

  const toggles: [keyof Layers, string, string][] = [
    ["members", t("map.layerMembers"), t("map.layerMembersHint")],
    ["lines", t("map.layerLines"), t("map.layerMembersHint")],
    ["deals", t("map.layerDeals"), t("map.layerDealsHint")],
    ["gap", t("map.layerGap"), t("map.layerGapHint")],
  ];

  return (
    <div className="relative h-[calc(100dvh-3.5rem)] w-full overflow-hidden">
      <MapView
        className="h-full w-full"
        layers={layers}
        filters={filters}
        selected={selected}
        onSelect={setSelected}
        focus={layers.gap ? "medellin" : "colombia"}
      />

      {/* Layers and filters */}
      <button
        type="button"
        onClick={() => setPanelOpen((o) => !o)}
        className="absolute left-3 top-3 z-10 rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium shadow-sm md:hidden"
      >
        {panelOpen ? t("map.hidePanel") : t("map.showPanel")}
      </button>
      <aside
        className={`absolute left-3 top-14 z-10 max-h-[calc(100%-5rem)] w-[min(18rem,calc(100%-1.5rem))] overflow-y-auto rounded-2xl border border-line bg-surface/95 p-4 shadow-lg backdrop-blur md:top-3 md:block ${
          panelOpen ? "block" : "hidden"
        }`}
      >
        <h1 className="text-lg font-semibold">{t("map.title")}</h1>
        <p className="mt-3 text-xs font-medium uppercase tracking-wider text-muted">{t("map.layers")}</p>
        <ul className="mt-2 space-y-2">
          {toggles.map(([k, label, hint]) => (
            <li key={k}>
              <label className="flex cursor-pointer items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={layers[k]}
                  onChange={(e) => setLayers((l) => ({ ...l, [k]: e.target.checked }))}
                  className="mt-0.5 h-4 w-4 accent-[var(--green)]"
                  data-tour={`layer-${k}`}
                />
                <span className="text-sm leading-tight">
                  {label}
                  <span className="block text-xs text-muted">{hint}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
        {layers.deals && (
          <p className="mt-3 rounded-lg bg-paper p-2 text-xs text-muted">
            {verifiedDeals.length === 0 ? t("map.noVerifiedDeals") : t("map.verifiedDeals", { n: verifiedDeals.length })}
          </p>
        )}

        <p className="mt-5 text-xs font-medium uppercase tracking-wider text-muted">{t("map.filters")}</p>
        <div className="mt-2 space-y-2">
          <Select
            label={t("map.filterType")}
            value={filters.type}
            onChange={setF("type")}
            options={[["all", t("map.all")], ["startup", t("types.startups")], ["investor", t("types.investors")], ["incubator", t("types.incubators")]]}
          />
          <Select label={t("map.filterSector")} value={filters.sector} onChange={setF("sector")} options={[["all", t("map.all")], ...SECTORS.map((s) => [s, t(`sectors.${s}`)] as [string, string])]} />
          <Select label={t("map.filterStage")} value={filters.stage} onChange={setF("stage")} options={[["all", t("map.all")], ...STAGES.map((s) => [s, t(`stages.${s}`)] as [string, string])]} />
          <Select label={t("map.filterCity")} value={filters.city} onChange={setF("city")} options={[["all", t("map.all")], ...memberCities.map((c) => [c, c] as [string, string])]} />
          <button type="button" onClick={() => setFilters(DEFAULT_FILTERS)} className="text-xs text-muted underline underline-offset-2 hover:text-ink">
            {t("map.reset")}
          </button>
        </div>
        <MapLegend gap={layers.gap} />
      </aside>

      {/* Selection panel */}
      <AnimatePresence>
        {(member || deal) && (
          <motion.aside
            key={selected?.id}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-x-3 bottom-3 z-20 max-h-[70%] overflow-y-auto rounded-2xl border border-line bg-surface p-5 shadow-xl md:inset-x-auto md:bottom-auto md:right-3 md:top-3 md:max-h-[calc(100%-1.5rem)] md:w-[22rem]"
          >
            <button type="button" onClick={() => setSelected(null)} className="float-right -mr-1 -mt-1 rounded-md p-1 text-muted hover:text-ink" aria-label={t("common.close")}>
              <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M5 5l10 10M15 5L5 15" /></svg>
            </button>
            {member && (
              <MemberDetails
                member={member}
                view={memberViewById(members, member.id)}
                onApply={() => router.push("/apply")}
                onDemo={async () => {
                  await demo.start("founder");
                  router.push("/app");
                }}
              />
            )}
            {deal && <DealDetails deal={deal} />}
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
