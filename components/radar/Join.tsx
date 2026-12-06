"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/Logo";
import { CITIES, JOBS, SECTORS, SECTOR_COLOR, STARTUPS, jobsFor, posted, startupById, type Job, type Startup } from "@/lib/radar/data";
import { useRadar } from "@/lib/radar/store";
import { Icon, StartupTags, Tag, Tile, inputCls } from "./ui";

/* Positions for the floating cards around the headline (desktop only). */
const SLOTS = [
  { cls: "left-[1.5%] top-[20%] w-[20rem]", blur: false, kind: "startup" },
  { cls: "left-[1%] top-[52%] w-[19rem]", blur: false, kind: "job" },
  { cls: "left-[24%] top-[4%] w-[15rem] scale-90", blur: true, kind: "job" },
  { cls: "left-[39%] top-[3%] w-[15rem] scale-90", blur: true, kind: "startup" },
  { cls: "right-[22%] top-[6%] w-[15rem] scale-90", blur: true, kind: "startup" },
  { cls: "right-[1.5%] top-[18%] w-[19rem]", blur: false, kind: "startup" },
  { cls: "right-[1%] top-[50%] w-[19rem]", blur: false, kind: "job" },
  { cls: "left-[3%] bottom-[16%] w-[15rem] scale-90", blur: true, kind: "startup" },
  { cls: "right-[4%] bottom-[15%] w-[15rem] scale-90", blur: true, kind: "job" },
] as const;

function FloatStartup({ s }: { s: Startup }) {
  return (
    <div className="rounded-2xl border border-line bg-paper p-4 shadow-[0_18px_40px_-24px_rgb(0_0_0/0.35)]">
      <div className="flex items-center gap-3">
        <span className="relative">
          <Tile s={s} />
          <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-paper bg-emerald-500" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display font-semibold">{s.title}</p>
          <p className="truncate text-sm text-muted">{CITIES[s.city].name}, Colombia</p>
        </div>
        <span className="text-sm">
          <b className="rounded-full bg-ink px-2 py-0.5 text-xs text-paper">{jobsFor(s.id).length}</b> roles
        </span>
      </div>
      <p className="mt-3 line-clamp-2 text-sm text-ink/80">{s.about}</p>
      <div className="mt-3 flex gap-1.5 overflow-hidden">
        <StartupTags s={s} />
      </div>
    </div>
  );
}

function FloatJob({ j }: { j: Job }) {
  const s = startupById(j.startupId)!;
  return (
    <div className="rounded-2xl border border-line bg-paper p-4 shadow-[0_18px_40px_-24px_rgb(0_0_0/0.35)]">
      <div className="flex items-center gap-3">
        <Tile s={s} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display font-semibold">{j.title}</p>
          <p className="truncate text-sm text-muted">
            {s.title} · {posted(j.daysAgo)}
          </p>
        </div>
        <Icon name="bookmark" className="h-5 w-5 text-muted" />
      </div>
      <div className="mt-3 flex gap-1.5 overflow-hidden">
        <Tag>{j.mode}</Tag>
        <Tag>{s.sector}</Tag>
      </div>
      <p className="mt-3 flex items-center justify-between text-sm">
        <span className="flex items-center gap-1 text-muted">
          <Icon name="pin" className="h-4 w-4" /> {CITIES[s.city].name}
        </span>
        <span className="font-medium underline underline-offset-4">View role →</span>
      </p>
    </div>
  );
}

/** Sign-up: floating sample cards, a find-a-job / hire toggle and a password-free email step. */
export function Join() {
  const router = useRouter();
  const [, setAccount] = useRadar("account");
  const [shuffle, setShuffle] = useState(0);
  const [tab, setTab] = useState<"job" | "hire">("job");
  const [emailOpen, setEmailOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const hiring = STARTUPS.filter((s) => jobsFor(s.id).length > 0);
  const startupAt = (i: number) => hiring[(i * 7 + shuffle * 5) % hiring.length];
  const jobAt = (i: number) => JOBS[(i * 11 + shuffle * 13) % JOBS.length];
  const newSinceYesterday = JOBS.filter((j) => j.daysAgo <= 1).length;

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <header className="relative z-20 flex items-center justify-between px-6 py-5 sm:px-10">
        <Link href="/radar" className="flex items-center gap-2.5">
          <Logo color="var(--verde)" className="h-8 w-auto" />
          <span className="font-display text-2xl font-bold tracking-tight">
            puente <span className="text-verde">radar</span>
          </span>
        </Link>
        <Link href="/radar/map" className="flex items-center gap-1.5 text-sm font-medium underline decoration-line underline-offset-4 hover:decoration-ink">
          <Icon name="arrowLeft" className="h-4 w-4" /> Back to the map
        </Link>
      </header>

      <div className="pointer-events-none absolute inset-0 hidden xl:block" aria-hidden>
        {SLOTS.map((slot, i) => (
          <div key={`${i}-${shuffle}`} className={`absolute transition-all duration-500 ${slot.cls} ${slot.blur ? "opacity-50 blur-[3px]" : ""}`}>
            {slot.kind === "startup" ? <FloatStartup s={startupAt(i)} /> : <FloatJob j={jobAt(i)} />}
          </div>
        ))}
      </div>

      <main className="relative z-10 mx-auto flex max-w-2xl flex-col items-center px-6 pb-24 pt-10 text-center xl:pt-40">
        <button type="button" onClick={() => setShuffle((n) => n + 1)} className="mb-10 hidden items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 text-sm font-medium shadow-sm hover:border-ink xl:flex">
          <Icon name="shuffle" className="h-4 w-4" /> Shuffle startups
        </button>
        <div className="flex rounded-xl bg-niebla p-1 ring-1 ring-line" role="tablist" aria-label="I want to">
          {(
            [
              ["job", "Find a startup job", "briefcase"],
              ["hire", "Hire for my startup", "user"],
            ] as const
          ).map(([k, label, icon]) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={tab === k}
              onClick={() => setTab(k)}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${tab === k ? "bg-paper text-ink shadow-sm" : "text-muted"}`}
            >
              <Icon name={icon} className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>

        {tab === "job" ? (
          <>
            <h1 className="mt-8 font-display text-5xl font-bold tracking-tight sm:text-6xl">New roles, every morning</h1>
            <p className="mt-5 text-lg leading-relaxed text-muted">
              We track {STARTUPS.length} Colombian startups and pull the roles straight from their job boards. Tell us what you want, and new matches find you first.
            </p>
            {!emailOpen ? (
              <div className="mt-8 grid w-full gap-3 sm:grid-cols-2">
                <button type="button" onClick={() => setEmailOpen(true)} className="flex items-center justify-center gap-2 rounded-xl bg-ink px-5 py-4 font-semibold text-paper hover:opacity-90">
                  <Icon name="mail" /> Continue with email
                </button>
                <Link href="/radar" className="flex items-center justify-center gap-2 rounded-xl border border-line bg-paper px-5 py-4 font-semibold hover:border-ink">
                  Just browse
                </Link>
              </div>
            ) : (
              <form
                className="mt-8 flex w-full flex-col gap-3 sm:flex-row"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
                  setAccount(email.trim());
                  router.push("/radar/onboarding");
                }}
              >
                <label htmlFor="join-email" className="sr-only">
                  Email
                </label>
                <input id="join-email" type="email" autoFocus autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" className={inputCls} aria-invalid={!!error} aria-describedby={error ? "join-err" : undefined} />
                <button type="submit" className="shrink-0 rounded-xl bg-ink px-6 py-3 font-semibold text-paper">
                  Continue
                </button>
              </form>
            )}
            {error && (
              <p id="join-err" className="mt-2 text-sm text-clay" role="alert">
                {error}
              </p>
            )}
            <p className="mt-6 flex items-center gap-2 text-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
              <b>{newSinceYesterday}</b> new roles since yesterday
            </p>
            <p className="mt-3 text-xs text-muted">No password needed · Saved in this browser only</p>
          </>
        ) : (
          <>
            <h1 className="mt-8 font-display text-5xl font-bold tracking-tight sm:text-6xl">Hire where startup talent looks</h1>
            <p className="mt-5 text-lg leading-relaxed text-muted">List your roles for free. We pick them up from your careers page every night, and people who match get them first.</p>
            <div className="mt-8 grid w-full gap-3 sm:grid-cols-2">
              <Link href="/radar/hire" className="flex items-center justify-center gap-2 rounded-xl bg-ink px-5 py-4 font-semibold text-paper">
                Add my startup <Icon name="arrow" />
              </Link>
              <Link href="/radar/featured" className="flex items-center justify-center gap-2 rounded-xl border border-line bg-paper px-5 py-4 font-semibold hover:border-ink">
                Get featured
              </Link>
            </div>
          </>
        )}
      </main>

      <div className="absolute inset-x-0 bottom-6 z-10 overflow-hidden" aria-hidden>
        <p className="mb-3 text-center text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-muted">Startups across every sector and city</p>
        <div className="flex w-max animate-[radar-marquee_40s_linear_infinite] gap-3">
          {[...SECTORS, ...Object.values(CITIES).map((c) => c.name), ...SECTORS].map((x, i) => (
            <span key={i} className="flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 text-sm font-medium">
              <span className="h-3 w-3 rounded" style={{ background: SECTOR_COLOR[x as keyof typeof SECTOR_COLOR] ?? "var(--verde)" }} />
              {x}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
