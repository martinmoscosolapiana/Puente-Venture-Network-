"use client";

import { useMemo, useState } from "react";
import { CITIES, SECTORS, STAGES, STARTUPS, jobsFor, type CityKey } from "@/lib/radar/data";
import { Eyebrow, Icon, SampleNote, StartupCard } from "./ui";

/** Every startup on Radar, filterable by sector, city and stage. */
export function StartupsDirectory() {
  const [sector, setSector] = useState("");
  const [city, setCity] = useState<CityKey | "">("");
  const [stage, setStage] = useState("");
  const [q, setQ] = useState("");
  const [hiring, setHiring] = useState(false);

  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    return STARTUPS.filter(
      (s) =>
        (!sector || s.sector === sector) &&
        (!city || s.city === city) &&
        (!stage || s.stage === stage) &&
        (!hiring || jobsFor(s.id).length > 0) &&
        (!n || `${s.title} ${s.about} ${s.sector}`.toLowerCase().includes(n)),
    ).sort((a, b) => Number(b.featured) - Number(a.featured) || jobsFor(b.id).length - jobsFor(a.id).length);
  }, [sector, city, stage, q, hiring]);

  const sel = "rounded-full border border-line bg-paper px-4 py-2.5 text-sm text-ink";

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-8 md:pt-14">
      <Eyebrow>The directory</Eyebrow>
      <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">Colombian startups</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">
        {STARTUPS.length} startups across {new Set(STARTUPS.map((s) => s.city)).size} cities. Open a profile to see what they do, how far along they are and every role they have open.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-2">
        <label className="flex min-w-[240px] flex-1 items-center gap-2 rounded-full border border-line bg-paper px-4 py-2.5 focus-within:border-verde">
          <Icon name="search" className="h-4 w-4 text-muted" />
          <span className="sr-only">Search startups</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search what they do…" className="min-w-0 flex-1 bg-transparent text-sm focus:outline-none" />
        </label>
        <select aria-label="Sector" value={sector} onChange={(e) => setSector(e.target.value)} className={sel}>
          <option value="">All sectors</option>
          {SECTORS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select aria-label="City" value={city} onChange={(e) => setCity(e.target.value as CityKey)} className={sel}>
          <option value="">All cities</option>
          {Object.entries(CITIES).map(([k, c]) => (
            <option key={k} value={k}>
              {c.name}
            </option>
          ))}
        </select>
        <select aria-label="Stage" value={stage} onChange={(e) => setStage(e.target.value)} className={sel}>
          <option value="">All stages</option>
          {STAGES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button type="button" aria-pressed={hiring} onClick={() => setHiring((v) => !v)} className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium ${hiring ? "bg-ink text-paper" : "border border-line bg-paper"}`}>
          <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden /> Hiring now
        </button>
      </div>
      <p className="mt-4 text-sm text-muted">{list.length} startups</p>
      <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((s) => (
          <StartupCard key={s.id} s={s} />
        ))}
      </div>
      <SampleNote className="mt-10 text-center" />
    </div>
  );
}
