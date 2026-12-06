"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { CITIES, FUNCTIONS, HIRING_STARTUPS, JOBS, NEW_THIS_WEEK, STAGES, TOP_HIRING, fnLabel, startupById, type CityKey, type FunctionKey, type Mode } from "@/lib/radar/data";
import { Icon, JobCard, SampleNote, Tile } from "./ui";

const PAGE = 24;

/** The Radar home: search every role, filter by function, city, mode and stage. */
export function JobsHome() {
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [fn, setFn] = useState<FunctionKey | "all" | "new">((params.get("fn") as FunctionKey) ?? "all");
  const [city, setCity] = useState<CityKey | "">((params.get("city") as CityKey) ?? "");
  const [mode, setMode] = useState<Mode | "">((params.get("mode") as Mode) ?? "");
  const [stage, setStage] = useState("");
  const [intern, setIntern] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [limit, setLimit] = useState(PAGE);

  const base = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return JOBS.filter((j) => {
      const s = startupById(j.startupId)!;
      if (city && s.city !== city) return false;
      if (mode && j.mode !== mode) return false;
      if (stage && s.stage !== stage) return false;
      if (intern && j.type !== "Internship") return false;
      if (!needle) return true;
      return [j.title, s.title, s.sector, CITIES[s.city].name, fnLabel(j.fn), j.mode].join(" ").toLowerCase().includes(needle);
    });
  }, [query, city, mode, stage, intern]);

  const shown = fn === "all" ? base : fn === "new" ? base.filter((j) => j.daysAgo < 7) : base.filter((j) => j.fn === fn);
  const count = (k: FunctionKey) => base.filter((j) => j.fn === k).length;
  const activeFilters = [city, mode, stage, intern ? "x" : ""].filter(Boolean).length;
  const stack = TOP_HIRING.slice(0, 7);

  const quick = (href: string) => {
    router.push(href);
    const u = new URLSearchParams(href.split("?")[1]);
    setCity((u.get("city") as CityKey) ?? "");
    setMode((u.get("mode") as Mode) ?? "");
    setFn((u.get("fn") as FunctionKey) ?? "all");
    setLimit(PAGE);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-8 md:pt-14">
      <header className="text-center">
        <div className="flex justify-center" aria-hidden>
          {stack.map((s, i) => (
            <span key={s.id} className="-mx-1.5 transition-transform hover:-translate-y-1" style={{ transform: `rotate(${(i - 3) * 4}deg)`, zIndex: 10 - Math.abs(i - 3) }}>
              <span className="block rounded-[1.1rem] shadow-[0_10px_24px_-10px_rgb(0_0_0/0.45)]">
                <Tile s={s} size="lg" ring />
              </span>
            </span>
          ))}
        </div>
        <p className="mt-6 text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-muted">Startup jobs in Colombia</p>
        <h1 className="mx-auto mt-3 max-w-3xl font-display text-4xl font-bold tracking-tight sm:text-6xl">What role are you looking for?</h1>
        <p className="mt-4 text-lg text-muted">
          <b className="font-semibold text-ink">{JOBS.length.toLocaleString()}</b> open roles at <b className="font-semibold text-ink">{HIRING_STARTUPS}</b> Colombian startups.
          <br className="hidden sm:block" /> Straight from their job boards, <b className="font-semibold text-ink">{NEW_THIS_WEEK}</b> new this week.
        </p>

        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setQuery(q);
            setLimit(PAGE);
          }}
          className="mx-auto mt-8 flex max-w-3xl items-center gap-2 rounded-full bg-niebla p-2 pl-5 ring-1 ring-line focus-within:ring-2 focus-within:ring-verde"
        >
          <Icon name="search" className="h-5 w-5 shrink-0 text-muted" />
          <label htmlFor="radar-q" className="sr-only">
            Search roles, startups or cities
          </label>
          <input
            id="radar-q"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              if (!e.target.value) setQuery("");
            }}
            placeholder="Product designer in Medellín…"
            className="min-w-0 flex-1 bg-transparent py-2 text-lg text-ink placeholder:text-muted focus:outline-none"
          />
          <button type="submit" aria-label="Search" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink text-paper transition-transform hover:scale-105">
            <Icon name="arrow" />
          </button>
        </form>
        <div className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
          {[
            ["Bogotá jobs", "/radar?city=bogota"],
            ["Medellín jobs", "/radar?city=medellin"],
            ["Engineering roles", "/radar?fn=engineering"],
            ["Remote roles", "/radar?mode=Remote"],
          ].map(([label, href]) => (
            <button key={href} type="button" onClick={() => quick(href)} className="underline decoration-line underline-offset-4 hover:decoration-ink">
              {label}
            </button>
          ))}
        </div>
      </header>

      <div className="mt-12 flex items-center gap-3">
        <div className="relative flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1 [mask-image:linear-gradient(to_right,black_92%,transparent)]" role="tablist" aria-label="Function">
          <Chip on={fn === "all"} onClick={() => setFn("all")}>
            All
          </Chip>
          <Chip on={fn === "new"} onClick={() => setFn("new")}>
            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden /> New <Count n={base.filter((j) => j.daysAgo < 7).length} />
          </Chip>
          {FUNCTIONS.filter((f) => count(f.key) > 0)
            .sort((a, b) => count(b.key) - count(a.key))
            .map((f) => (
              <Chip key={f.key} on={fn === f.key} onClick={() => setFn(f.key)}>
                {f.label} <Count n={count(f.key)} />
              </Chip>
            ))}
        </div>
        <span className="hidden shrink-0 text-sm text-muted lg:block">
          <b className="font-semibold text-ink">{shown.length}</b> roles
        </span>
        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          aria-expanded={showFilters}
          className="flex shrink-0 items-center gap-2 rounded-full bg-niebla px-4 py-2.5 text-sm font-medium ring-1 ring-line hover:ring-ink"
        >
          <Icon name="sliders" className="h-4 w-4" /> Filters
          {activeFilters > 0 && <span className="rounded-full bg-verde px-1.5 text-xs font-bold text-on-verde">{activeFilters}</span>}
        </button>
      </div>

      {showFilters && (
        <div className="mt-4 grid gap-4 rounded-2xl border border-line bg-paper p-5 sm:grid-cols-2 lg:grid-cols-5">
          <Select label="City" value={city} onChange={(v) => setCity(v as CityKey)} options={Object.entries(CITIES).map(([k, c]) => [k, c.name])} />
          <Select label="Work mode" value={mode} onChange={(v) => setMode(v as Mode)} options={["Onsite", "Hybrid", "Remote"].map((m) => [m, m])} />
          <Select label="Company stage" value={stage} onChange={setStage} options={STAGES.map((s) => [s, s])} />
          <label className="flex items-center gap-2 self-end pb-3 text-sm">
            <input type="checkbox" checked={intern} onChange={(e) => setIntern(e.target.checked)} className="h-4 w-4 accent-[var(--verde)]" /> Internships only
          </label>
          <button
            type="button"
            onClick={() => {
              setCity("");
              setMode("");
              setStage("");
              setIntern(false);
              setQ("");
              setQuery("");
            }}
            className="self-end pb-3 text-left text-sm font-medium underline underline-offset-4"
          >
            Clear all
          </button>
        </div>
      )}

      {shown.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-line p-10 text-center">
          <p className="font-display text-xl font-semibold">No roles match yet.</p>
          <p className="mt-2 text-muted">
            Try fewer filters, or{" "}
            <Link href="/radar/alerts" className="font-medium text-verde underline underline-offset-4">
              set an alert
            </Link>{" "}
            and we&apos;ll tell you when one opens.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {shown.slice(0, limit).map((j) => (
            <JobCard key={j.id} job={j} />
          ))}
        </div>
      )}
      {shown.length > limit && (
        <div className="mt-8 text-center">
          <button type="button" onClick={() => setLimit((l) => l + PAGE)} className="rounded-full border border-line bg-paper px-6 py-3 font-semibold hover:border-ink">
            Show more roles ({shown.length - limit} left)
          </button>
        </div>
      )}
      <SampleNote className="mt-10 text-center" />
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={on}
      onClick={onClick}
      className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-medium transition-colors ${on ? "bg-ink text-paper" : "bg-niebla text-ink ring-1 ring-line hover:ring-ink"}`}
    >
      {children}
    </button>
  );
}

const Count = ({ n }: { n: number }) => <span className="opacity-60">{n}</span>;

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[][] }) {
  return (
    <label className="text-sm">
      <span className="mb-1 block font-medium">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-ink">
        <option value="">Any</option>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}
