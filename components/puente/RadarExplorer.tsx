"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CONTACT_EMAIL } from "@/lib/config";
import { FUNDING_STAGES, LABELS, NON_TECH, isFormal, type FundingStage, type PJob, type PStartup } from "@/lib/puente/model";
import { CITIES, SECTORS, type CityKey } from "@/lib/radar/data";
import { Icon, Tile } from "@/components/radar/ui";
import type { RadarMapHandle } from "@/components/radar/RadarMapGL";
import { track } from "@/lib/puente/track";
import { JobFacts, SalaryRange, VerifiedBy, useTx } from "./bits";
import { TrustBadges, TrustLine } from "./TrustBadges";
import { StoryCard, type StoryView } from "./Stories";
import { WhatsAppShare } from "./WhatsApp";

// MapLibre and the tiles only load when the map is on screen (always on desktop, on demand on phones).
const MapGL = dynamic(() => import("@/components/radar/RadarMapGL"), { ssr: false, loading: () => <div className="h-full w-full animate-pulse bg-niebla" /> });

export type Tab = "startups" | "empleos" | "historias";
export type RadarInitial = { tab?: Tab; primer?: boolean; city?: CityKey; startup?: string; job?: string };

const SALARY_FLOORS = [0, 1_500_000, 3_000_000, 5_000_000, 8_000_000];
const HOME = { lng: -74.4, lat: 6.6, zoom: 5.2 };
const cop = (n: number) => `$${(n / 1e6).toLocaleString("es-CO")} M`;

/**
 * Puente Radar (public): one map with everything on it. The side panel switches between startups,
 * verified jobs and stories; filters fold away behind one small button; picking a startup or a job
 * opens its card inside the panel, so people never leave the map.
 */
export function RadarExplorer({ startups, jobs, stories, initial = {} }: { startups: PStartup[]; jobs: PJob[]; stories: StoryView[]; initial?: RadarInitial }) {
  const { tx, locale } = useTx();
  const map = useRef<RadarMapHandle>(null);
  const byId = useMemo(() => new Map(startups.map((s) => [s.id, s])), [startups]);

  const [tab, setTab] = useState<Tab>(initial.tab ?? (initial.job || initial.primer ? "empleos" : "startups"));
  const [city, setCity] = useState<CityKey | "">(initial.city ?? "");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [sector, setSector] = useState("");
  const [stage, setStage] = useState<FundingStage | "">("");
  const [investor, setInvestor] = useState("");
  const [floor, setFloor] = useState(0);
  const [hiring, setHiring] = useState(false);
  const [primer, setPrimer] = useState(!!initial.primer);
  const [noExp, setNoExp] = useState(false);
  const [noEnglish, setNoEnglish] = useState(false);
  const [formal, setFormal] = useState(false);
  const [sel, setSel] = useState<string | null>(initial.startup && byId.has(initial.startup) ? initial.startup : null);
  const [jobSel, setJobSel] = useState<string | null>(initial.job && jobs.some((j) => j.id === initial.job) ? initial.job : null);
  const [view, setView] = useState<"list" | "map">("list");
  const [desktop, setDesktop] = useState(false);
  const used = useRef(new Set<string>());

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setDesktop(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // Keep the address shareable: /mapa?startup=… or ?empleo=…
  useEffect(() => {
    const u = new URL(window.location.href);
    for (const k of ["startup", "empleo", "tab", "primer"]) u.searchParams.delete(k);
    if (jobSel) u.searchParams.set("empleo", jobSel);
    else if (sel) u.searchParams.set("startup", sel);
    else if (tab !== "startups") u.searchParams.set("tab", tab);
    window.history.replaceState(null, "", u.pathname + (u.search || ""));
  }, [sel, jobSel, tab]);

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
  const needle = q.trim().toLowerCase();

  const startupOk = (s: PStartup) =>
    (!city || s.city === city) &&
    (!sector || s.sector === sector) &&
    (!stage || s.funding_stage === stage) &&
    (!investor || s.investors.includes(investor) || s.accelerators.includes(investor));

  const jobFilters = !!(floor || primer || noExp || noEnglish || formal);
  const jobOk = (j: PJob) =>
    (!floor || (j.salary_max_cop ?? j.salary_min_cop ?? 0) >= floor) &&
    (!primer || NON_TECH.includes(j.category)) &&
    (!noExp || j.no_experience) &&
    (!noEnglish || j.english_required === "none") &&
    (!formal || isFormal(j));

  const jobList = useMemo(
    () =>
      jobs.filter((j) => {
        const s = byId.get(j.startupId);
        if (!s || !startupOk(s) || !jobOk(j)) return false;
        return !needle || `${j.title} ${s.title} ${j.location}`.toLowerCase().includes(needle);
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [jobs, byId, city, sector, stage, investor, floor, primer, noExp, noEnglish, formal, needle],
  );
  const jobsBy = useMemo(() => {
    const m = new Map<string, PJob[]>();
    for (const j of jobList) m.set(j.startupId, [...(m.get(j.startupId) ?? []), j]);
    return m;
  }, [jobList]);

  const startupList = useMemo(
    () =>
      startups
        .filter((s) => {
          if (!startupOk(s)) return false;
          if (hiring && !s.hiring_now) return false;
          if (jobFilters && !jobsBy.has(s.id)) return false;
          return !needle || [s.title, s.sector, s.about, CITIES[s.city]?.name].join(" ").toLowerCase().includes(needle);
        })
        .sort((a, b) => b.open_jobs - a.open_jobs || a.title.localeCompare(b.title)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [startups, city, sector, stage, investor, hiring, jobFilters, jobsBy, needle],
  );

  const storyList = useMemo(
    () => stories.filter((st) => {
      const s = byId.get(st.startup_id);
      return s && startupOk(s) && (!needle || `${st.first_name} ${st.role} ${st.startup_title} ${st.background ?? ""}`.toLowerCase().includes(needle));
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stories, byId, city, sector, stage, investor, needle],
  );

  // What the map shows follows the tab.
  const onMap = useMemo(() => {
    if (tab === "empleos") return startups.filter((s) => jobsBy.has(s.id));
    if (tab === "historias") return startups.filter((s) => storyList.some((st) => st.startup_id === s.id));
    return startupList;
  }, [tab, startups, jobsBy, storyList, startupList]);
  const counts = useMemo(() => Object.fromEntries(startups.map((s) => [s.id, jobsBy.get(s.id)?.length ?? 0])), [startups, jobsBy]);

  const active = [sector, stage, investor, floor, hiring, primer, noExp, noEnglish, formal].filter(Boolean).length;
  const reset = () => {
    setSector("");
    setStage("");
    setInvestor("");
    setFloor(0);
    setHiring(false);
    setPrimer(false);
    setNoExp(false);
    setNoEnglish(false);
    setFormal(false);
  };

  const fly = (lng: number, lat: number, z: number) => map.current?.fly(lng, lat, z);
  const pickCity = tracked<CityKey | "">("city", (k) => {
    setCity(k);
    setSel(null);
    setJobSel(null);
    if (k) fly(CITIES[k].lng, CITIES[k].lat, 11);
    else fly(HOME.lng, HOME.lat, HOME.zoom);
  });
  const openStartup = (s: PStartup) => {
    setSel(s.id);
    setJobSel(null);
    if (s.city !== "colombia") fly(s.lng, s.lat, 12.5);
  };
  const openJob = (j: PJob) => {
    setJobSel(j.id);
    const s = byId.get(j.startupId);
    if (s && s.city !== "colombia") fly(s.lng, s.lat, 12.5);
  };
  const back = () => (jobSel ? setJobSel(null) : setSel(null));

  const selected = sel ? byId.get(sel) : undefined;
  const job = jobSel ? jobs.find((j) => j.id === jobSel) : undefined;
  const cityCounts = (Object.keys(CITIES) as CityKey[])
    .map((k) => ({ k, n: startups.filter((s) => s.city === k).length }))
    .filter((x) => x.n > 0 && x.k !== "colombia")
    .sort((a, b) => b.n - a.n)
    .slice(0, 6);
  const featured = startups.filter((s) => s.hiring_now).slice(0, 5);

  const tabs: [Tab, string, number][] = [
    ["startups", tx("Startups", "Startups"), startupList.length],
    ["empleos", tx("Empleos", "Jobs"), jobList.length],
    ["historias", tx("Historias", "Stories"), storyList.length],
  ];

  return (
    <div className="relative flex h-[calc(100dvh-4rem)] overflow-hidden bg-crema">
      {/* ---------- Side panel ---------- */}
      <section
        className={`flex min-h-0 w-full flex-col border-line bg-crema lg:w-[420px] lg:flex-none lg:border-r ${view === "map" ? "hidden lg:flex" : "flex"}`}
        aria-label={tx("Panel del radar", "Radar panel")}
      >
        {job || selected ? (
          <Detail
            key={job?.id ?? selected!.id}
            job={job}
            startup={job ? byId.get(job.startupId)! : selected!}
            jobs={jobs.filter((j) => j.startupId === (job?.startupId ?? selected!.id))}
            stories={stories.filter((st) => st.startup_id === (job?.startupId ?? selected!.id))}
            onBack={back}
            onJob={openJob}
          />
        ) : (
          <>
            <div className="border-b border-line px-5 pb-3 pt-4">
              <nav aria-label={tx("Ubicación", "Location")} className="flex items-center gap-1.5 text-xs text-muted">
                <button type="button" onClick={() => pickCity("")} className={city ? "hover:text-ink" : "text-ink"}>
                  Colombia
                </button>
                {city && (
                  <>
                    <span aria-hidden>›</span>
                    <span>{CITIES[city].region}</span>
                    <span aria-hidden>›</span>
                    <span className="text-ink">{CITIES[city].name}</span>
                  </>
                )}
              </nav>
              <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight">{city ? CITIES[city].name : "Colombia"}</h1>
              <p className="text-sm text-muted" aria-live="polite">
                <b className="font-semibold text-ink">{startupList.length}</b> startups · <b className="font-semibold text-ink">{jobList.length}</b> {tx("empleos verificados", "verified jobs")}
              </p>

              <div className="mt-3 flex items-center gap-2">
                <label className="flex flex-1 items-center gap-2 rounded-full bg-paper px-3.5 py-2 ring-1 ring-line focus-within:ring-2 focus-within:ring-verde">
                  <Icon name="search" className="h-4 w-4 text-muted" />
                  <span className="sr-only">{tx("Buscar", "Search")}</span>
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tx("Startup, cargo o ciudad", "Startup, role or city")} className="min-w-0 flex-1 bg-transparent text-sm focus:outline-none" />
                </label>
                <button
                  type="button"
                  onClick={() => setOpen((o) => !o)}
                  aria-expanded={open}
                  aria-controls="radar-filters"
                  className={`relative flex h-9 w-9 items-center justify-center rounded-full ring-1 ${open || active ? "bg-ink text-paper ring-ink" : "bg-paper ring-line hover:ring-ink"}`}
                  title={tx("Filtros", "Filters")}
                >
                  <Icon name="sliders" className="h-4 w-4" />
                  <span className="sr-only">{tx("Filtros", "Filters")}</span>
                  {active > 0 && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-sol px-1 text-[10px] font-bold text-ink">{active}</span>}
                </button>
              </div>

              {open && (
                <div id="radar-filters" className="mt-3 space-y-2.5 rounded-xl bg-paper p-3 ring-1 ring-line">
                  <div className="grid grid-cols-2 gap-2">
                    <Mini label={tx("Sector", "Sector")} value={sector} onChange={tracked("sector", setSector)} options={[["", tx("Todos", "All")], ...sectors.map((x) => [x, x] as [string, string])]} />
                    <Mini label={tx("Etapa", "Stage")} value={stage} onChange={(v) => tracked("stage", setStage)(v as FundingStage | "")} options={[["", tx("Todas", "All")], ...FUNDING_STAGES.map((x) => [x, LABELS.stage[x][locale]] as [string, string])]} />
                    <Mini label={tx("Inversionista", "Investor")} value={investor} onChange={tracked("investor", setInvestor)} options={[["", tx("Todos", "All")], ...investors.map((x) => [x, x] as [string, string])]} />
                    <Mini
                      label={tx("Salario", "Salary")}
                      value={String(floor)}
                      onChange={(v) => tracked("salary", setFloor)(Number(v))}
                      options={SALARY_FLOORS.map((f) => [String(f), f ? tx(`Desde ${cop(f)}`, `From ${cop(f)}`) : tx("Cualquiera", "Any")] as [string, string])}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Toggle on={hiring} set={tracked("hiring", setHiring)}>{tx("Contratando", "Hiring")}</Toggle>
                    <Toggle on={primer} set={tracked("first_job", setPrimer)}>{tx("Primer empleo (sin código)", "First job (non-tech)")}</Toggle>
                    <Toggle on={noExp} set={tracked("no_experience", setNoExp)}>{tx("Sin experiencia", "No experience")}</Toggle>
                    <Toggle on={noEnglish} set={tracked("no_english", setNoEnglish)}>{tx("Sin inglés", "No English")}</Toggle>
                    <Toggle on={formal} set={tracked("formal", setFormal)}>{tx("Empleo formal", "Formal job")}</Toggle>
                  </div>
                  {active > 0 && (
                    <button type="button" onClick={reset} className="text-xs text-muted underline underline-offset-4 hover:text-ink">
                      {tx("Quitar filtros", "Clear filters")}
                    </button>
                  )}
                </div>
              )}

              {!city && !open && (
                <div className="mt-2.5 flex gap-1.5 overflow-x-auto" role="group" aria-label={tx("Ciudad", "City")}>
                  {cityCounts.map((x) => (
                    <button key={x.k} type="button" onClick={() => pickCity(x.k)} className="shrink-0 rounded-full bg-paper px-2.5 py-1 text-xs ring-1 ring-line hover:ring-ink">
                      {CITIES[x.k].name} <span className="text-muted">{x.n}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-4 border-b border-line px-5 text-sm" role="tablist" aria-label={tx("Qué ver", "What to show")}>
              {tabs.map(([k, label, n]) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  aria-selected={tab === k}
                  onClick={() => setTab(k)}
                  className={`-mb-px border-b-2 py-2.5 font-medium ${tab === k ? "border-verde text-ink" : "border-transparent text-muted hover:text-ink"}`}
                >
                  {label} <span className="text-xs text-muted">{n}</span>
                </button>
              ))}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3" role="tabpanel">
              {tab === "startups" && (
                <ul className="space-y-2">
                  {startupList.map((s) => (
                    <li key={s.id}>
                      <button
                        type="button"
                        onClick={() => openStartup(s)}
                        className="flex w-full items-start gap-3 rounded-2xl border border-line bg-paper p-3 text-left hover:border-ink"
                      >
                        <Tile s={s} size="sm" />
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold text-ink">{s.title}</span>
                          <span className="block text-xs text-muted">
                            {s.sector} · {CITIES[s.city]?.name}
                          </span>
                          <TrustLine s={s} />
                        </span>
                        {(() => {
                          // With job filters on, count only the jobs that match them.
                          const n = jobFilters ? (jobsBy.get(s.id)?.length ?? 0) : s.open_jobs;
                          return n > 0 ? (
                            <span className="shrink-0 rounded-full bg-green-soft px-2 py-0.5 text-xs font-semibold text-verde">
                              {n === 1 ? tx("1 empleo", "1 job") : tx(`${n} empleos`, `${n} jobs`)}
                            </span>
                          ) : null;
                        })()}
                      </button>
                    </li>
                  ))}
                  {startupList.length === 0 && <Empty any={startups.length > 0} onReset={reset} />}
                </ul>
              )}

              {tab === "empleos" && (
                <ul className="space-y-2">
                  {jobList.map((j) => (
                    <li key={j.id}>
                      <JobRow j={j} s={byId.get(j.startupId)!} onOpen={() => openJob(j)} />
                    </li>
                  ))}
                  {jobList.length === 0 && <Empty any={jobs.length > 0} onReset={reset} kind="jobs" />}
                </ul>
              )}

              {tab === "historias" && (
                <div className="space-y-3">
                  {storyList.map((st) => (
                    <StoryCard key={st.id} s={st} />
                  ))}
                  {storyList.length === 0 && (
                    <p className="rounded-2xl border border-dashed border-line bg-paper p-5 text-center text-sm text-muted">
                      {tx("Pronto: personas que pasaron de otros trabajos a una startup cuentan cómo llegaron.", "Coming soon: people who moved into a startup tell how they got there.")}
                    </p>
                  )}
                </div>
              )}
            </div>

            <PanelFooter />
          </>
        )}
      </section>

      {/* ---------- Map ---------- */}
      <div className={`relative min-w-0 flex-1 ${view === "list" ? "hidden lg:block" : "block"}`}>
        {(desktop || view === "map") && (
          <MapGL
            ref={map}
            startups={onMap}
            counts={counts}
            rolesLabel={tx("empleos verificados", "verified jobs")}
            selected={job?.startupId ?? sel}
            onSelect={(s) => {
              const p = byId.get(s.id);
              if (p) {
                openStartup(p);
                setView("list");
              }
            }}
          />
        )}
        {featured.length > 0 && !sel && !jobSel && (
          <div className="pointer-events-none absolute bottom-8 left-0 right-14 hidden gap-2.5 overflow-x-auto px-4 xl:flex">
            <button
              type="button"
              onClick={() => {
                setPrimer(true);
                setTab("empleos");
              }}
              className="pointer-events-auto flex shrink-0 items-center gap-3 rounded-2xl bg-ink px-4 py-2.5 text-left text-paper shadow-xl"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-dashed border-paper/40">
                <Icon name="sparkle" className="h-4 w-4" />
              </span>
              <span>
                <span className="block font-display text-sm font-semibold">{tx("Tu primer empleo startup →", "Your first startup job →")}</span>
                <span className="block text-xs opacity-70">{tx("Sin ser programador", "No coding needed")}</span>
              </span>
            </button>
            {featured.map((s) => (
              <button key={s.id} type="button" onClick={() => openStartup(s)} className="pointer-events-auto flex w-64 shrink-0 items-center gap-3 rounded-2xl border border-line bg-paper px-3.5 py-2.5 text-left shadow-xl">
                <Tile s={s} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-sm font-semibold">{s.title}</span>
                  <span className="block truncate text-xs text-muted">{CITIES[s.city]?.name}</span>
                </span>
                <span className="rounded-full bg-green-soft px-2 py-0.5 text-xs font-semibold text-verde">{s.open_jobs}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Phones: list first, the map loads only when asked for. */}
      <button
        type="button"
        onClick={() => setView((v) => (v === "list" ? "map" : "list"))}
        className="absolute bottom-20 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper shadow-xl lg:hidden"
      >
        <Icon name={view === "list" ? "map" : "stack"} className="h-4 w-4" />
        {view === "list" ? tx("Mapa", "Map") : tx("Lista", "List")}
      </button>
    </div>
  );
}

/* ---------- Pieces ---------- */

function Mini({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <label className="block min-w-0">
      <span className="mb-0.5 block text-[11px] font-medium uppercase tracking-wider text-muted">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full truncate rounded-lg border border-line bg-crema px-2 py-1.5 text-xs text-ink focus:border-verde focus:outline-none">
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}

function Toggle({ on, set, children }: { on: boolean; set: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={() => set(!on)} className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${on ? "bg-verde text-on-verde ring-verde" : "bg-crema text-ink ring-line hover:ring-ink"}`}>
      {children}
    </button>
  );
}

function JobRow({ j, s, onOpen }: { j: PJob; s: PStartup; onOpen: () => void }) {
  const { tx } = useTx();
  return (
    <button type="button" onClick={onOpen} className="flex w-full items-start gap-3 rounded-2xl border border-line bg-paper p-3 text-left hover:border-ink">
      <Tile s={s} size="sm" />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold leading-tight text-ink">{j.title}</span>
        <span className="block text-xs text-muted">
          {s.title} · {j.location || CITIES[s.city]?.name}
        </span>
        <span className="mt-1 block text-xs">
          <SalaryRange job={j} />
          {isFormal(j) && <span className="ml-2 font-semibold text-verde">{tx("Empleo formal", "Formal job")}</span>}
        </span>
      </span>
    </button>
  );
}

function Empty({ any, onReset, kind = "startups" }: { any: boolean; onReset: () => void; kind?: "startups" | "jobs" }) {
  const { tx } = useTx();
  return (
    <li className="rounded-2xl border border-dashed border-line bg-paper p-5 text-center text-sm">
      {any ? (
        <>
          <p>{tx("Nada coincide con esos filtros.", "Nothing matches those filters.")}</p>
          <button type="button" onClick={onReset} className="mt-1 text-muted underline underline-offset-4 hover:text-ink">
            {tx("Quitar filtros", "Clear filters")}
          </button>
        </>
      ) : (
        <>
          <p className="font-medium">{kind === "jobs" ? tx("Estamos verificando las primeras ofertas.", "We're verifying the first openings.") : tx("Estamos revisando las primeras startups.", "We're reviewing the first startups.")}</p>
          <p className="mt-1 text-muted">
            {tx("Solo mostramos startups y empleos que revisamos a mano, con la fecha. Vuelve pronto.", "We only show startups and jobs we've checked by hand, with the date. Check back soon.")}
          </p>
        </>
      )}
    </li>
  );
}

/** Startup or job card, inside the panel. */
function Detail({ startup: s, job, jobs, stories, onBack, onJob }: { startup: PStartup; job?: PJob; jobs: PJob[]; stories: StoryView[]; onBack: () => void; onJob: (j: PJob) => void }) {
  const { tx, locale } = useTx();
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-crema/95 px-4 py-2.5 backdrop-blur">
        <button type="button" onClick={onBack} className="flex items-center gap-1.5 text-sm text-muted hover:text-ink">
          <Icon name="arrowLeft" className="h-4 w-4" /> {job ? s.title : tx("Volver", "Back")}
        </button>
        <Link href={job ? `/empleos/${job.id}` : `/startups/${s.id}`} className="text-xs text-muted underline underline-offset-4 hover:text-ink">
          {tx("Abrir página", "Open page")}
        </Link>
      </div>

      {job ? (
        <div className="space-y-4 p-5">
          <div className="flex items-start gap-3">
            <Tile s={s} />
            <div className="min-w-0">
              <h2 className="font-display text-xl font-semibold leading-tight">{job.title}</h2>
              <p className="text-sm text-muted">
                {s.title} · {job.location || CITIES[s.city]?.name}
              </p>
            </div>
          </div>
          <p className="text-lg">
            <SalaryRange job={job} />
          </p>
          <div className="flex flex-wrap gap-1.5">
            <JobFacts job={job} />
          </div>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-2 rounded-xl bg-paper p-3 text-xs ring-1 ring-line">
            <dt className="text-muted">{tx("Contrato", "Contract")}</dt>
            <dd>{job.contract_type ? LABELS.contract[job.contract_type][locale] : tx("Sin dato", "Not stated")}</dd>
            <dt className="text-muted">{tx("Salud y pensión", "Health & pension")}</dt>
            <dd>{job.social_security_paid === true ? tx("Sí, las paga", "Yes, paid") : job.social_security_paid === false ? "No" : tx("Sin dato", "Not stated")}</dd>
            <dt className="text-muted">{tx("Inglés", "English")}</dt>
            <dd>{job.english_required ? LABELS.english[job.english_required][locale] : tx("Sin dato", "Not stated")}</dd>
            <dt className="text-muted">{tx("Estudios", "Education")}</dt>
            <dd>{job.education_level ? LABELS.education[job.education_level][locale] : tx("Sin dato", "Not stated")}</dd>
          </dl>
          <VerifiedBy date={job.verified_at} />
          <div className="flex flex-col gap-2">
            <a href={`/api/apply/${encodeURIComponent(job.id)}`} target="_blank" rel="nofollow noopener" className="inline-flex items-center justify-center gap-2 rounded-full bg-verde px-4 py-2.5 text-sm font-semibold text-on-verde hover:bg-verde-hover">
              {tx(`Aplicar en la página de ${s.title}`, `Apply on ${s.title}'s site`)} <Icon name="arrow" className="h-4 w-4" />
            </a>
            <WhatsAppShare kind="job" id={job.id} path={`/empleos/${job.id}`} text={tx(`${job.title} en ${s.title}, verificado por Puente`, `${job.title} at ${s.title}, verified by Puente`)} />
          </div>
        </div>
      ) : (
        <div className="space-y-4 p-5">
          <div className="flex items-start gap-3">
            <Tile s={s} size="lg" />
            <div className="min-w-0">
              <h2 className="font-display text-2xl font-bold leading-tight">{s.title}</h2>
              <p className="text-sm text-muted">
                {s.sector} · {CITIES[s.city]?.name}
              </p>
            </div>
          </div>
          {s.about && <p className="text-sm leading-relaxed">{s.about}</p>}
          <TrustBadges s={s} />

          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              {tx("Empleos verificados", "Verified jobs")} · {jobs.length}
            </h3>
            {jobs.length ? (
              <ul className="space-y-2">
                {jobs.map((j) => (
                  <li key={j.id}>
                    <JobRow j={j} s={s} onOpen={() => onJob(j)} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">{tx("Ahora mismo no tiene empleos verificados.", "No verified jobs right now.")}</p>
            )}
          </div>

          {stories.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{tx("Historias", "Stories")}</h3>
              {stories.map((st) => (
                <StoryCard key={st.id} s={st} showStartup={false} />
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
            <Link href={`/startups/${s.id}`} className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-paper">
              {tx("Perfil, preguntas y embajadores", "Profile, questions and ambassadors")} <Icon name="arrow" className="h-4 w-4" />
            </Link>
            <WhatsAppShare kind="startup" id={s.id} path={`/startups/${s.id}`} text={tx(`${s.title} en el radar de Puente`, `${s.title} on Puente's radar`)} />
          </div>
        </div>
      )}
    </div>
  );
}

/** Guides and community, small, at the foot of the panel. */
function PanelFooter() {
  const { tx } = useTx();
  const links: [string, string][] = [
    ["/startup-o-corporativo", tx("¿Startup o corporativo?", "Startup or corporate?")],
    ["/embajadores", tx("Embajadores", "Ambassadors")],
    ["/fellows", "Fellows 2027"],
  ];
  return (
    <div className="space-y-1.5 border-t border-line px-5 py-2.5 text-xs text-muted">
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        {links.map(([href, label]) => (
          <Link key={href} href={href} className="font-medium text-ink/80 hover:text-ink">
            {label}
          </Link>
        ))}
      </div>
      <div className="flex flex-wrap gap-x-2">
        <span>{tx("Revisadas a mano, con fecha", "Checked by hand, dated")}</span>·
        <Link href="/privacidad" className="hover:text-ink">
          {tx("Privacidad", "Privacy")}
        </Link>
        ·
        <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-ink">
          {CONTACT_EMAIL}
        </a>
      </div>
    </div>
  );
}
