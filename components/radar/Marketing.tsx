"use client";

import Link from "next/link";
import { useState } from "react";
import { CITIES, JOBS, NEW_THIS_WEEK, SECTORS, STAGES, STARTUPS, TOP_HIRING, fnLabel, jobsFor, startupById } from "@/lib/radar/data";
import { useRadar } from "@/lib/radar/store";
import { CONTACT_EMAIL } from "@/lib/config";
import { Eyebrow, Icon, StartupCard, Tile, btnGhost, btnPrimary, inputCls } from "./ui";

const SLOTS_TOTAL = 10;
const SLOTS_TAKEN = 7;

/* ---------- Newsletter ---------- */
export function Newsletter() {
  const [saved, setSaved] = useRadar("newsletter");
  const [email, setEmail] = useState("");
  const [err, setErr] = useState("");
  const picks = JOBS.slice(0, 3);
  const weekStartups = new Set(JOBS.filter((j) => j.daysAgo < 7).map((j) => j.startupId)).size;

  return (
    <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-12 sm:px-8 lg:min-h-dvh lg:grid-cols-[1fr_520px] lg:pt-0">
      <div>
        <p className="flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-muted">
          <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden /> Puente Radar spotlight · Weekly
        </p>
        <h1 className="mt-5 font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl">
          We track {JOBS.length}+ startup roles so you can read the 25 that matter.
        </h1>
        <p className="mt-6 max-w-xl text-xl leading-relaxed text-muted">Every Sunday, 25 Colombian startup roles worth your week, across engineering, product, operations and sales. Before they hit the job boards.</p>
        {saved ? (
          <p className="mt-8 flex max-w-xl items-center gap-3 rounded-2xl border border-verde bg-green-soft p-4 font-medium text-ink">
            <Icon name="check" className="h-5 w-5 text-verde" /> You&apos;re on the list as {saved}.
            <button type="button" onClick={() => setSaved("")} className="ml-auto text-sm underline underline-offset-4">
              Unsubscribe
            </button>
          </p>
        ) : (
          <form
            className="mt-8 flex max-w-xl flex-col gap-3 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              if (!/^\S+@\S+\.\S+$/.test(email)) return setErr("Enter a valid email address.");
              setSaved(email.trim());
            }}
          >
            <label htmlFor="nl-email" className="sr-only">
              Email
            </label>
            <input id="nl-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" className={inputCls} aria-invalid={!!err} />
            <button type="submit" className="shrink-0 rounded-xl bg-ink px-6 py-3 font-display font-semibold text-paper hover:opacity-90">
              Get the Sunday email →
            </button>
          </form>
        )}
        {err && !saved && (
          <p className="mt-2 text-sm text-clay" role="alert">
            {err}
          </p>
        )}
        <p className="mt-5 text-sm text-muted">Free. One email a week. Unsubscribe any time.</p>
      </div>

      <div className="rounded-3xl border border-line bg-paper shadow-[0_30px_60px_-30px_rgb(0_0_0/0.35)]">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <span className="flex items-center gap-2">
            <span className="font-display text-lg font-bold">
              puente <span className="text-verde">radar</span>
            </span>
            <span className="rounded-md border border-line px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-muted">Spotlight</span>
          </span>
          <span className="text-xs text-muted" suppressHydrationWarning>
            {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
          </span>
        </div>
        <div className="p-6">
          <p className="font-display text-xl font-semibold">
            {NEW_THIS_WEEK} new jobs across {weekStartups} Colombian startups this week.
          </p>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-muted">Hot picks</p>
          <div className="mt-3 space-y-3">
            {picks.map((j, i) => {
              const s = startupById(j.startupId)!;
              return (
                <div key={j.id} className="rounded-2xl bg-bosque p-5 text-white">
                  <p className="font-display text-lg font-semibold leading-snug">{j.title}</p>
                  <div className="mt-3 flex gap-2 text-[0.65rem] font-semibold uppercase tracking-[0.16em]">
                    <span className="rounded-md border border-menta/50 px-2 py-1 text-menta">{i === 0 ? "New today" : j.daysAgo <= 1 ? "Yesterday" : `${j.daysAgo} days ago`}</span>
                    <span className="rounded-md border border-white/25 px-2 py-1 text-white/80">{fnLabel(j.fn)}</span>
                  </div>
                  <div className="mt-4 flex items-center gap-3 border-t border-white/15 pt-4">
                    <Tile s={s} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{s.title}</span>
                      <span className="block text-xs text-white/65">{CITIES[s.city].name}, Colombia</span>
                    </span>
                    <Link href={`/radar/jobs/${j.id}`} className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-bosque">
                      Apply →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Get featured ---------- */
export function Featured() {
  const left = SLOTS_TOTAL - SLOTS_TAKEN;
  const example = TOP_HIRING[0];
  const mail = (subject: string) => `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;
  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-12 sm:px-8 md:pt-20">
      <header className="text-center">
        <h1 className="mx-auto max-w-4xl font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-7xl">Get featured where startup talent is already looking.</h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted">
          A map of <b className="text-ink">{STARTUPS.length}</b> Colombian startups and every role they have open. People browsing Radar have already decided they want to work at a startup.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={mail("Featured slot on Puente Radar")} className="inline-flex items-center gap-2 rounded-xl bg-ink px-6 py-3.5 font-semibold text-paper hover:opacity-90">
            Take a slot <Icon name="arrow" className="h-4 w-4" />
          </a>
          <a href={mail("Question about featuring on Puente Radar")} className={btnGhost}>
            Ask a question first
          </a>
        </div>
      </header>

      <section className="mt-16 grid overflow-hidden rounded-3xl border border-line bg-paper md:grid-cols-[1.4fr_1fr]">
        <div className="border-b border-line p-8 md:border-b-0 md:border-r">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Open roles on Radar right now</p>
          <p className="mt-4 font-display text-8xl font-bold tracking-tighter">{JOBS.length}</p>
          <p className="mt-3 max-w-md text-muted">Featured startups sit at the top of the map, the role search and the Sunday email, with a yellow outline so they stand out.</p>
          <div className="mt-8 flex gap-1.5" aria-label={`${SLOTS_TAKEN} of ${SLOTS_TOTAL} slots taken`}>
            {Array.from({ length: SLOTS_TOTAL }, (_, i) => (
              <span key={i} className={`h-2.5 flex-1 rounded-full ${i < SLOTS_TAKEN ? "bg-ink" : "bg-line"}`} />
            ))}
          </div>
        </div>
        <dl className="divide-y divide-line">
          {(
            [
              ["Startups on the map", "Across every sector", String(STARTUPS.length)],
              ["Cities covered", "From the coast to the coffee region", String(new Set(STARTUPS.map((s) => s.city)).size)],
              ["Slots remaining", "Ten is the cap", `${left}/${SLOTS_TOTAL}`],
            ] as const
          ).map(([k, sub, v]) => (
            <div key={k} className="flex items-center justify-between gap-4 p-7">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">{k}</dt>
                <dd className="mt-1 text-sm">{sub}</dd>
              </div>
              <span className="font-display text-4xl font-bold">{v}</span>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-16 grid items-center gap-10 md:grid-cols-2">
        <div>
          <Eyebrow>What you get</Eyebrow>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight">Seen first, every time</h2>
          <ul className="mt-6 space-y-4">
            {["Top of the map and the startup list in your city", "Your roles first in search, with a Featured badge", "A spot in the Sunday email's hot picks", "A card on the map's featured strip"].map((x) => (
              <li key={x} className="flex gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sol text-on-sol">
                  <Icon name="check" className="h-4 w-4" />
                </span>
                {x}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl bg-niebla p-6">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-muted">How it looks</p>
          <StartupCard s={example} />
        </div>
      </section>
    </div>
  );
}

/* ---------- Hire ---------- */
export function Hire() {
  const [f, setF] = useState({ what: "", city: "bogota", sector: SECTORS[0] as string, stage: STAGES[1] as string, careers: "", email: "" });
  const up = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  const body = `What the startup does: ${f.what}\nCity: ${CITIES[f.city as keyof typeof CITIES].name}\nSector: ${f.sector}\nStage: ${f.stage}\nCareers page: ${f.careers}\nContact: ${f.email}`;
  const hiringNow = STARTUPS.filter((s) => jobsFor(s.id).length).length;
  const sel = "mt-1 w-full rounded-xl border border-line bg-paper px-3 py-3 text-ink";

  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-4 pb-20 pt-12 sm:px-8 md:pt-20 lg:grid-cols-[1fr_460px]">
      <div>
        <Eyebrow>For startups</Eyebrow>
        <h1 className="mt-3 font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl">Hire for your startup. Free.</h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
          Add your startup and we pick up your roles from your careers page every night. People who match get them first, by email and on the map. {hiringNow} startups are hiring on Radar now.
        </p>
        <ol className="mt-10 space-y-6">
          {[
            ["Add your startup", "Tell us what you do, where you are and where your roles live."],
            ["We sync every night", "New roles appear on Radar the next morning. Closed ones disappear."],
            ["Matches find you", "People whose preferences fit get your role by email before anyone else."],
          ].map(([h, p], i) => (
            <li key={h} className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-verde font-display font-bold text-on-verde">{i + 1}</span>
              <span>
                <span className="block font-display text-lg font-semibold">{h}</span>
                <span className="text-muted">{p}</span>
              </span>
            </li>
          ))}
        </ol>
        <Link href="/radar/featured" className="mt-10 inline-flex items-center gap-2 font-semibold text-verde underline underline-offset-4">
          Want to stand out? Get featured <Icon name="arrow" className="h-4 w-4" />
        </Link>
      </div>
      <form
        className="space-y-4 rounded-3xl border border-line bg-paper p-6 shadow-sm"
        onSubmit={(e) => {
          e.preventDefault();
          window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Add my startup to Puente Radar")}&body=${encodeURIComponent(body)}`;
        }}
      >
        <h2 className="font-display text-2xl font-semibold">Add your startup</h2>
        <label className="block text-sm font-medium">
          What does it do? (one line)
          <input required value={f.what} onChange={up("what")} placeholder="e.g. Payroll advances for hourly workers" className={`${inputCls} mt-1`} />
        </label>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block text-sm font-medium">
            City
            <select value={f.city} onChange={up("city")} className={sel}>
              {Object.entries(CITIES).map(([k, c]) => (
                <option key={k} value={k}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium">
            Sector
            <select value={f.sector} onChange={up("sector")} className={sel}>
              {SECTORS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium">
            Stage
            <select value={f.stage} onChange={up("stage")} className={sel}>
              {STAGES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
        <label className="block text-sm font-medium">
          Careers page
          <input required type="url" value={f.careers} onChange={up("careers")} placeholder="https://" className={`${inputCls} mt-1`} />
        </label>
        <label className="block text-sm font-medium">
          Your email
          <input required type="email" value={f.email} onChange={up("email")} placeholder="you@startup.co" className={`${inputCls} mt-1`} />
        </label>
        <button type="submit" className={`${btnPrimary} w-full`}>
          Send it <Icon name="arrow" className="h-4 w-4" />
        </button>
        <p className="text-xs text-muted">Opens your email app with the details filled in, addressed to {CONTACT_EMAIL}.</p>
      </form>
    </div>
  );
}
