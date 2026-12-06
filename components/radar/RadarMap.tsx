"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { CITIES, STARTUPS, TOP_HIRING, jobsFor, type CityKey, type Startup } from "@/lib/radar/data";
import type { RadarMapHandle } from "./RadarMapGL";
import { Icon, StartupCard, Tile } from "./ui";

const RadarMapGL = dynamic(() => import("./RadarMapGL"), { ssr: false, loading: () => <div className="h-full w-full animate-pulse bg-niebla" /> });

type Sort = "signal" | "roles" | "newest";

/** Split view: list of startups on the left, the map of Colombia on the right. */
export function RadarMap() {
  const map = useRef<RadarMapHandle>(null);
  const [city, setCity] = useState<CityKey | null>(null);
  const [q, setQ] = useState("");
  const [hiring, setHiring] = useState(false);
  const [sort, setSort] = useState<Sort>("signal");
  const [selected, setSelected] = useState<string | null>(null);
  const [panel, setPanel] = useState(true);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const xs = STARTUPS.filter(
      (s) =>
        (!city || s.city === city) &&
        (!hiring || jobsFor(s.id).length > 0) &&
        (!needle || [s.title, s.sector, s.about, CITIES[s.city].name, CITIES[s.city].region].join(" ").toLowerCase().includes(needle)),
    );
    const roles = (s: Startup) => jobsFor(s.id).length;
    return [...xs].sort((a, b) =>
      sort === "roles" ? roles(b) - roles(a) : sort === "newest" ? (b.founded ?? 0) - (a.founded ?? 0) : Number(b.featured) - Number(a.featured) || roles(b) - roles(a),
    );
  }, [city, q, hiring, sort]);

  const rolesIn = list.reduce((n, s) => n + jobsFor(s.id).length, 0);
  const hiringCount = list.filter((s) => jobsFor(s.id).length > 0).length;
  const featured = TOP_HIRING.filter((s) => jobsFor(s.id).length > 0).slice(0, 6);

  const goCity = (k: CityKey | null) => {
    setCity(k);
    setSelected(null);
    if (k) map.current?.fly(CITIES[k].lng, CITIES[k].lat, 11);
    else map.current?.fly(-74.4, 6.6, 5.2);
  };
  const select = (s: Startup) => {
    setSelected(s.id);
    map.current?.fly(s.lng, s.lat, 12.5);
  };
  const cityCounts = Object.entries(CITIES)
    .map(([k, c]) => ({ k: k as CityKey, c, n: STARTUPS.filter((s) => s.city === k).length }))
    .filter((x) => x.n > 0 && x.k !== "colombia")
    .sort((a, b) => b.n - a.n);

  return (
    <div className="flex h-[calc(100dvh-57px-64px)] flex-col md:h-dvh md:flex-row">
      {panel && (
        <section className="order-2 flex min-h-0 flex-1 flex-col border-line bg-crema md:order-1 md:w-[440px] md:flex-none md:border-r" aria-label="Startups">
          <div className="border-b border-line px-5 pb-4 pt-5">
            <div className="flex items-center justify-between">
              <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-muted">
                <button type="button" onClick={() => goCity(null)} className={city ? "hover:text-ink" : "text-ink"}>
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
              <button type="button" onClick={() => setPanel(false)} className="hidden rounded-md p-1 text-muted hover:text-ink md:block" aria-label="Hide list">
                <Icon name="panel" className="h-5 w-5" />
              </button>
            </div>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight">{city ? CITIES[city].name : "Colombia"}</h1>
            <p className="mt-1 text-muted">
              <b className="font-semibold text-ink">{list.length}</b> startups · <b className="font-semibold text-ink">{rolesIn}</b> open roles
            </p>
            <div className="mt-4 flex items-center gap-2">
              <label className="flex flex-1 items-center gap-2 rounded-full bg-niebla px-4 py-2.5 ring-1 ring-line focus-within:ring-2 focus-within:ring-verde">
                <Icon name="search" className="h-4 w-4 text-muted" />
                <span className="sr-only">Search startups, cities, sectors</span>
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search startups, cities, sectors" className="min-w-0 flex-1 bg-transparent text-sm focus:outline-none" />
              </label>
              <label className="relative flex h-10 w-10 items-center justify-center rounded-full bg-niebla ring-1 ring-line" title="Sort">
                <Icon name="filter" className="h-4 w-4" />
                <span className="sr-only">Sort</span>
                <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="absolute inset-0 cursor-pointer opacity-0">
                  <option value="signal">Signal</option>
                  <option value="roles">Most roles</option>
                  <option value="newest">Newest</option>
                </select>
              </label>
            </div>
            <div className="mt-3 flex gap-2 overflow-x-auto">
              <button
                type="button"
                aria-pressed={hiring}
                onClick={() => setHiring((v) => !v)}
                className={`flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium ${hiring ? "bg-ink text-paper" : "bg-niebla ring-1 ring-line"}`}
              >
                <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden /> Hiring now <span className="opacity-60">{hiringCount}</span>
              </button>
              {!city &&
                cityCounts.map((x) => (
                  <button key={x.k} type="button" onClick={() => goCity(x.k)} className="shrink-0 rounded-full bg-niebla px-3.5 py-1.5 text-sm ring-1 ring-line hover:ring-ink">
                    {x.c.name} <span className="opacity-60">{x.n}</span>
                  </button>
                ))}
            </div>
          </div>
          <div className="flex items-center justify-between px-5 pt-4 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            <span>{list.length} startups</span>
            <span className="normal-case tracking-normal">
              Sort: <b className="text-ink">{{ signal: "Signal", roles: "Most roles", newest: "Newest" }[sort]}</b>
            </span>
          </div>
          <ul className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-4">
            {list.map((s) => (
              <li key={s.id}>
                <StartupCard s={s} onSelect={() => select(s)} active={selected === s.id} />
              </li>
            ))}
            {list.length === 0 && <li className="rounded-2xl border border-dashed border-line p-6 text-center text-muted">No startups match. Try another search.</li>}
          </ul>
          <div className="flex gap-3 border-t border-line px-5 py-3 text-xs text-muted">
            <Link href="/radar/featured" className="hover:text-ink">
              Submit a startup
            </Link>
            · <a href="mailto:hola@puentenetwork.com" className="hover:text-ink">Feedback</a> ·
            <span>Public sources</span>
          </div>
        </section>
      )}

      <div className="relative order-1 h-[34vh] md:order-2 md:h-auto md:flex-1">
        <RadarMapGL ref={map} startups={list} selected={selected} onSelect={select} />
        {!panel && (
          <button type="button" onClick={() => setPanel(true)} className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-paper px-4 py-2 text-sm font-semibold shadow-lg ring-1 ring-line">
            <Icon name="panel" className="h-4 w-4" /> Show list
          </button>
        )}
        <Link href="/radar/featured" className="absolute right-4 top-4 hidden items-center gap-2 rounded-full bg-paper px-4 py-2.5 text-sm font-semibold shadow-lg ring-1 ring-line hover:ring-ink sm:flex">
          <Icon name="megaphone" className="h-4 w-4" /> Get featured
        </Link>
        <div className="pointer-events-none absolute inset-x-0 bottom-8 hidden gap-3 overflow-x-auto px-4 lg:flex">
          <Link href="/radar/featured" className="pointer-events-auto flex shrink-0 items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-paper shadow-xl">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-dashed border-paper/40">
              <Icon name="plus" className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-display font-semibold">Your startup here →</span>
              <span className="block text-xs opacity-70">Seen by everyone using Radar</span>
            </span>
          </Link>
          {featured.map((s) => (
            <button key={s.id} type="button" onClick={() => select(s)} className="pointer-events-auto flex w-72 shrink-0 items-center gap-3 rounded-2xl border border-line bg-paper px-4 py-3 text-left shadow-xl">
              <Tile s={s} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display font-semibold">{s.title}</span>
                <span className="block truncate text-xs text-muted">{CITIES[s.city].name}, Colombia</span>
              </span>
              <span className="rounded-full bg-niebla px-2 py-0.5 text-xs">
                <b>{jobsFor(s.id).length}</b> roles
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
