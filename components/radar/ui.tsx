"use client";

import Link from "next/link";
import { CITIES, SECTOR_COLOR, SYNCED_AT, STARTUPS, fnLabel, posted, startupById, jobsFor, type Job, type Startup } from "@/lib/radar/data";
import { toggleIn, useRadar } from "@/lib/radar/store";

/* ---------- Icons (24px line icons) ---------- */
const PATHS = {
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.3-4.3",
  map: "M9 4 3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5 9 4zM9 4v13M15 6.5v13",
  briefcase: "M4 8h16v11H4zM9 8V5h6v3M4 13h16",
  stack: "M5 10h14v9H5zM7 7h10M9 4h6",
  bookmark: "M7 4h10v16l-5-4-5 4z",
  bell: "M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0",
  book: "M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  building: "M6 20V5h9v15M15 10h4v10M9 8h3M9 11h3M9 14h3M4 20h17",
  megaphone: "M4 10v4h3l7 4V6L7 10zM17 9a4 4 0 0 1 0 6M7 14l1 5h2",
  panel: "M4 5h16v14H4zM9 5v14",
  arrow: "M5 12h14M13 6l6 6-6 6",
  arrowLeft: "M19 12H5M11 6l-6 6 6 6",
  pin: "M12 21s-6-5.5-6-11a6 6 0 1 1 12 0c0 5.5-6 11-6 11zM12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  filter: "M4 6h16M7 12h10M10 18h4",
  sliders: "M4 7h10M18 7h2M4 17h4M12 17h8M14 4v6M8 14v6",
  shuffle: "M4 7h3l10 10h3M4 17h3l3-3M14 10l3-3h3M17 4l3 3-3 3M17 14l3 3-3 3",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 20a7 7 0 0 1 14 0",
  check: "M5 12l5 5L20 7",
  plus: "M12 5v14M5 12h14",
  x: "M6 6l12 12M18 6 6 18",
  lock: "M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  sparkle: "M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
  code: "M9 8l-4 4 4 4M15 8l4 4-4 4",
  layers: "M12 4l8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4",
  shapes: "M12 4l4 6H8zM4 14h6v6H4zM17 14a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  wrench: "M15 4a5 5 0 0 0-4.6 6.9L4 17.3 6.7 20l6.4-6.4A5 5 0 0 0 20 9l-3 1-2-2 1-3z",
} as const;
export type IconName = keyof typeof PATHS;

export function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={PATHS[name]} />
    </svg>
  );
}

/* ---------- Startup tile (monogram in the sector colour) ---------- */
export function Tile({ s, size = "md", ring = false }: { s: Startup; size?: "sm" | "md" | "lg" | "xl"; ring?: boolean }) {
  const dims = { sm: "h-8 w-8 text-[0.7rem] rounded-lg", md: "h-12 w-12 text-sm rounded-xl", lg: "h-14 w-14 text-base rounded-2xl", xl: "h-20 w-20 text-2xl rounded-3xl" }[size];
  if (s.logo)
    return (
      <span className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-line bg-white ${dims} ${ring ? "ring-2 ring-paper" : ""}`} aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element -- small local PNGs, no optimisation needed */}
        <img src={s.logo} alt="" className="h-full w-full object-contain p-[12%]" loading="lazy" />
      </span>
    );
  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center font-display font-bold text-white ${dims} ${ring ? "ring-2 ring-paper" : ""}`} style={{ background: SECTOR_COLOR[s.sector] }} aria-hidden>
      {s.initials}
    </span>
  );
}

export function HiringDot({ on }: { on: boolean }) {
  return on ? <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-paper bg-emerald-500" title="Hiring now" /> : null;
}

/* ---------- Small pieces ---------- */
export function Tag({ children, tone = "plain" }: { children: React.ReactNode; tone?: "plain" | "sol" | "verde" }) {
  const cls = tone === "sol" ? "bg-sol/25 text-ink" : tone === "verde" ? "bg-green-soft text-verde" : "bg-niebla text-ink";
  return <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium ${cls}`}>{children}</span>;
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-muted">{children}</p>;
}

export function SaveButton({ kind, id, label }: { kind: "job" | "startup"; id: string; label: string }) {
  const [list, setList] = useRadar(kind === "job" ? "savedJobs" : "savedStartups");
  const on = list.includes(id);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setList((l) => toggleIn(l, id));
      }}
      aria-pressed={on}
      aria-label={on ? `Remove ${label} from saved` : `Save ${label}`}
      className={`relative z-10 rounded-md p-1.5 transition-colors hover:bg-niebla ${on ? "text-verde" : "text-muted"}`}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden>
        <path d={PATHS.bookmark} />
      </svg>
    </button>
  );
}

/* ---------- Cards ---------- */
export function JobCard({ job }: { job: Job }) {
  const s = startupById(job.startupId)!;
  return (
    <article className={`lift group relative flex flex-col rounded-2xl border bg-paper p-5 ${job.featured ? "border-sol shadow-[0_0_0_1px_var(--sol)]" : "border-line"}`}>
      <div className="flex items-start gap-3">
        <Tile s={s} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-lg font-semibold leading-tight">
            <Link href={`/radar/jobs/${job.id}`} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none">
              {job.title}
            </Link>
          </h3>
          <p className="mt-0.5 truncate text-sm text-muted">
            <span className="text-ink/80">{s.title}</span> · {posted(job.daysAgo)}
          </p>
        </div>
        <SaveButton kind="job" id={job.id} label={job.title} />
      </div>
      <div className="mt-4 flex gap-1.5 overflow-hidden">
        {job.featured && <Tag tone="sol">Featured</Tag>}
        {job.type === "Internship" && <Tag>Internship</Tag>}
        <Tag tone="verde">{s.sector}</Tag>
        <Tag>{fnLabel(job.fn)}</Tag>
        <Tag>{job.mode}</Tag>
        {s.stage !== "Unknown" && <Tag>{s.stage}</Tag>}
      </div>
      <div className="mt-auto flex items-center justify-between pt-5 text-sm">
        <span className="flex items-center gap-1.5 text-muted">
          <Icon name="pin" className="h-4 w-4" />
          <span className="max-w-[14rem] truncate">{job.location || CITIES[s.city].name}</span>
        </span>
        <span className="flex items-center gap-1 font-medium underline decoration-line underline-offset-4 group-hover:decoration-ink">
          View role <Icon name="arrow" className="h-4 w-4" />
        </span>
      </div>
    </article>
  );
}

export function StartupCard({ s, compact = false, onSelect, active = false }: { s: Startup; compact?: boolean; onSelect?: () => void; active?: boolean }) {
  const roles = jobsFor(s.id).length;
  const body = (
    <>
      <div className="flex items-start gap-3">
        <span className="relative">
          <Tile s={s} />
          <HiringDot on={roles > 0} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-lg font-semibold leading-tight">{s.title}</h3>
          <p className="mt-0.5 truncate text-sm text-muted">
            {CITIES[s.city].name}, Colombia · {s.sector}
          </p>
        </div>
        {roles > 0 && (
          <span className="flex shrink-0 items-center gap-1.5 text-sm">
            <span className="rounded-full bg-ink px-2 py-0.5 text-xs font-bold text-paper">{roles}</span>
            <span className="hidden sm:inline">open roles</span>
          </span>
        )}
      </div>
      {!compact && <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink/85">{s.about}</p>}
      <div className="mt-3 flex gap-1.5 overflow-hidden">
        {s.featured && <Tag tone="sol">Featured</Tag>}
        <StartupTags s={s} />
      </div>
    </>
  );
  const cls = `lift relative block w-full rounded-2xl border bg-paper p-4 text-left ${s.featured || active ? "border-sol shadow-[0_0_0_1px_var(--sol)]" : "border-line"}`;
  if (onSelect)
    return (
      <div className={cls}>
        <button type="button" onClick={onSelect} className="absolute inset-0 rounded-2xl" aria-label={`Show ${s.title} on the map`} />
        {body}
        <Link href={`/radar/startups/${s.id}`} className="relative mt-3 inline-flex items-center gap-1 text-sm font-medium underline decoration-line underline-offset-4 hover:decoration-ink">
          Open profile <Icon name="arrow" className="h-4 w-4" />
        </Link>
      </div>
    );
  return (
    <Link href={`/radar/startups/${s.id}`} className={cls}>
      {body}
    </Link>
  );
}

/** Stage, money raised and year founded, showing only what is known. */
export function StartupTags({ s }: { s: Startup }) {
  return (
    <>
      {s.stage !== "Unknown" && <Tag tone="verde">{s.stage}</Tag>}
      {s.raisedShort && <Tag>Raised {s.raisedShort}</Tag>}
      {s.founded && <Tag>Founded {s.founded}</Tag>}
      {s.stage === "Unknown" && !s.raised && <Tag>{s.sector}</Tag>}
    </>
  );
}

export function SampleNote({ className = "" }: { className?: string }) {
  const date = SYNCED_AT ? new Date(SYNCED_AT).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : null;
  return (
    <p className={`text-xs text-muted ${className}`}>
      {STARTUPS.length} real Colombian startups from public sources. Roles come from their public job boards{date ? `, last synced ${date}` : ""}. Facts can go out of date; check the company before you apply.
    </p>
  );
}

export const inputCls = "w-full rounded-xl border border-line bg-paper px-4 py-3 text-base text-ink placeholder:text-muted focus:border-verde focus:outline-none";
export const btnPrimary = "inline-flex items-center justify-center gap-2 rounded-xl bg-verde px-5 py-3 font-semibold text-on-verde transition-colors hover:bg-verde-hover";
export const btnGhost = "inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-paper px-5 py-3 font-semibold text-ink transition-colors hover:border-ink";
