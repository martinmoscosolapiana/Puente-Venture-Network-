"use client";

import Link from "next/link";
import { useState } from "react";
import { CITIES, FUNCTIONS, JOBS, STARTUPS, fnLabel, jobById, startupById, type CityKey, type FunctionKey } from "@/lib/radar/data";
import { EMPTY_PREFS, matchingJobs, useRadar, type Prefs, type Profile } from "@/lib/radar/store";
import { STEPS } from "./Onboarding";
import { Eyebrow, Icon, JobCard, StartupCard, btnPrimary, inputCls, type IconName } from "./ui";

function SignInPrompt({ what }: { what: string }) {
  return (
    <div className="mt-8 rounded-2xl border border-dashed border-line bg-paper p-8 text-center">
      <p className="font-display text-xl font-semibold">Sign in to {what}</p>
      <p className="mt-2 text-muted">No password. Everything stays in this browser.</p>
      <Link href="/radar/join" className={`${btnPrimary} mt-5`}>
        Sign in <Icon name="arrow" className="h-4 w-4" />
      </Link>
    </div>
  );
}

/* ---------- Matches ---------- */
export function Matches() {
  const [prefs] = useRadar("prefs");
  const [limit, setLimit] = useState(24);
  const set = JSON.stringify(prefs) !== JSON.stringify(EMPTY_PREFS);
  const list = matchingJobs(prefs);
  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-8 md:pt-14">
      <Eyebrow>Your matches</Eyebrow>
      <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">{set ? `${list.length} roles match you` : "Tell us what you want"}</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">
        {set ? "Based on what you told us. Newest first." : "Answer a few quick questions and Radar shows only the roles that fit."}
      </p>
      <Link href="/radar/onboarding" className={`${set ? "mt-5 inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 font-semibold hover:border-ink" : `${btnPrimary} mt-6`}`}>
        {set ? "Edit preferences" : "Start (2 minutes)"} <Icon name="arrow" className="h-4 w-4" />
      </Link>
      {set && (
        <>
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {list.slice(0, limit).map((j) => (
              <JobCard key={j.id} job={j} />
            ))}
          </div>
          {list.length > limit && (
            <div className="mt-8 text-center">
              <button type="button" onClick={() => setLimit((l) => l + 24)} className="rounded-full border border-line bg-paper px-6 py-3 font-semibold hover:border-ink">
                Show more
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ---------- Saved ---------- */
export function Saved() {
  const [jobs] = useRadar("savedJobs");
  const [startups] = useRadar("savedStartups");
  const [tab, setTab] = useState<"roles" | "startups">("roles");
  const savedJobs = jobs.map(jobById).filter((j) => !!j);
  const savedStartups = startups.map(startupById).filter((s) => !!s);
  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-8 md:pt-14">
      <Eyebrow>Saved</Eyebrow>
      <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">Your shortlist</h1>
      <div className="mt-6 inline-flex rounded-xl bg-niebla p-1 ring-1 ring-line" role="tablist">
        {(
          [
            ["roles", `Roles (${savedJobs.length})`],
            ["startups", `Startups (${savedStartups.length})`],
          ] as const
        ).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`rounded-lg px-4 py-2 text-sm font-medium ${tab === k ? "bg-paper shadow-sm" : "text-muted"}`}>
            {l}
          </button>
        ))}
      </div>
      {(tab === "roles" ? savedJobs.length : savedStartups.length) === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-line bg-paper p-10 text-center">
          <Icon name="bookmark" className="mx-auto h-8 w-8 text-muted" />
          <p className="mt-3 font-display text-xl font-semibold">Nothing saved yet</p>
          <p className="mt-1 text-muted">Tap the bookmark on any {tab === "roles" ? "role" : "startup"} to keep it here.</p>
          <Link href={tab === "roles" ? "/radar" : "/radar/startups"} className="mt-4 inline-block font-medium text-verde underline underline-offset-4">
            Browse {tab}
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {tab === "roles" ? savedJobs.map((j) => <JobCard key={j!.id} job={j!} />) : savedStartups.map((s) => <StartupCard key={s!.id} s={s!} />)}
        </div>
      )}
    </div>
  );
}

/* ---------- Alerts ---------- */
export function Alerts() {
  const [account] = useRadar("account");
  const [alerts, setAlerts] = useRadar("alerts");
  const [fn, setFn] = useState<FunctionKey | "any">("any");
  const [city, setCity] = useState<CityKey | "any">("any");
  const [freq, setFreq] = useState<"daily" | "weekly">("daily");
  const countFor = (a: { fn: string; city: string }) => JOBS.filter((j) => (a.fn === "any" || j.fn === a.fn) && (a.city === "any" || startupById(j.startupId)!.city === a.city)).length;
  const sel = "w-full rounded-xl border border-line bg-paper px-3 py-3 text-ink";
  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-10 sm:px-8 md:pt-14">
      <Eyebrow>Alerts</Eyebrow>
      <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">Hear about roles first</h1>
      <p className="mt-3 text-lg text-muted">Pick a function and a city. When a matching role opens, you get it by email before it shows up anywhere else.</p>
      {!account ? (
        <SignInPrompt what="set alerts" />
      ) : (
        <>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setAlerts((a) => [...a, { id: `${Date.now()}`, fn, city, freq }]);
            }}
            className="mt-8 grid gap-4 rounded-2xl border border-line bg-paper p-5 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end"
          >
            <label className="text-sm font-medium">
              Function
              <select value={fn} onChange={(e) => setFn(e.target.value as FunctionKey)} className={`${sel} mt-1`}>
                <option value="any">Any function</option>
                {FUNCTIONS.map((f) => (
                  <option key={f.key} value={f.key}>
                    {f.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              City
              <select value={city} onChange={(e) => setCity(e.target.value as CityKey)} className={`${sel} mt-1`}>
                <option value="any">Anywhere</option>
                {Object.entries(CITIES).map(([k, c]) => (
                  <option key={k} value={k}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              How often
              <select value={freq} onChange={(e) => setFreq(e.target.value as "daily" | "weekly")} className={`${sel} mt-1`}>
                <option value="daily">Every morning</option>
                <option value="weekly">Weekly</option>
              </select>
            </label>
            <button type="submit" className={btnPrimary}>
              <Icon name="bell" className="h-4 w-4" /> Add
            </button>
          </form>
          <ul className="mt-6 space-y-3">
            {alerts.map((a) => (
              <li key={a.id} className="flex items-center gap-4 rounded-2xl border border-line bg-paper p-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-niebla">
                  <Icon name="bell" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">
                    {a.fn === "any" ? "Any role" : fnLabel(a.fn)} · {a.city === "any" ? "Anywhere in Colombia" : CITIES[a.city].name}
                  </p>
                  <p className="text-sm text-muted">
                    {a.freq === "daily" ? "Every morning" : "Weekly"} to {account} · {countFor(a)} roles open now
                  </p>
                </div>
                <button type="button" onClick={() => setAlerts((xs) => xs.filter((x) => x.id !== a.id))} className="rounded-md p-2 text-muted hover:text-clay" aria-label="Delete alert">
                  <Icon name="x" />
                </button>
              </li>
            ))}
            {alerts.length === 0 && <li className="rounded-2xl border border-dashed border-line p-6 text-center text-muted">No alerts yet.</li>}
          </ul>
          <p className="mt-6 text-xs text-muted">Radar is private and runs in this browser, so alerts are saved but no emails are sent yet.</p>
        </>
      )}
    </div>
  );
}

/* ---------- Profile ---------- */
const PREF_ROWS: { key: keyof Prefs; label: string; icon: IconName; step: number; weight: number }[] = [
  { key: "roles", label: "Roles", icon: "briefcase", step: 1, weight: 13 },
  { key: "experience", label: "Experience", icon: "sparkle", step: 2, weight: 9 },
  { key: "modes", label: "How and where", icon: "pin", step: 3, weight: 13 },
  { key: "stages", label: "Stages", icon: "building", step: 5, weight: 5 },
  { key: "sectors", label: "Industries", icon: "layers", step: 6, weight: 3 },
  { key: "languages", label: "Languages", icon: "globe", step: 7, weight: 5 },
  { key: "status", label: "Right now", icon: "user", step: 9, weight: 8 },
];
const PROFILE_ROWS: { key: keyof Profile; label: string; icon: IconName; placeholder: string; weight: number }[] = [
  { key: "name", label: "Name", icon: "user", placeholder: "Your full name", weight: 8 },
  { key: "linkedin", label: "LinkedIn", icon: "link", placeholder: "linkedin.com/in/…", weight: 7 },
  { key: "work", label: "Work", icon: "briefcase", placeholder: "Your last job. Founders look at this first.", weight: 10 },
  { key: "couldStart", label: "Could start", icon: "calendar", placeholder: "e.g. March 2027", weight: 6 },
  { key: "languages", label: "Languages", icon: "globe", placeholder: "e.g. Spanish (native), English (C1)", weight: 6 },
  { key: "permit", label: "Work permit", icon: "shield", placeholder: "e.g. Colombian citizen", weight: 7 },
];

function prefValue(p: Prefs, key: keyof Prefs) {
  const v = p[key];
  if (key === "roles") return (v as FunctionKey[]).map(fnLabel).join(", ");
  if (key === "modes") return [...p.modes, ...p.cities.map((c) => CITIES[c].name)].join(", ");
  return Array.isArray(v) ? v.join(", ") : (v ?? "");
}

export function ProfilePage() {
  const [account, setAccount] = useRadar("account");
  const [prefs] = useRadar("prefs");
  const [profile, setProfile] = useRadar("profile");
  const [editing, setEditing] = useState<keyof Profile | null>(null);
  const [draft, setDraft] = useState("");

  if (!account)
    return (
      <div className="mx-auto max-w-3xl px-4 pt-14">
        <SignInPrompt what="build your profile" />
      </div>
    );

  const steps = [
    ...PREF_ROWS.map((r) => ({ label: `Add your ${r.label.toLowerCase()}`, done: !!prefValue(prefs, r.key), weight: r.weight, href: `/radar/onboarding?step=${r.step}` })),
    ...PROFILE_ROWS.map((r) => ({ label: `Add your ${r.label.toLowerCase()}`, done: !!profile[r.key], weight: r.weight, href: "#profile-" + r.key })),
  ];
  const total = steps.reduce((n, s) => n + s.weight, 0);
  const pct = Math.round((steps.filter((s) => s.done).reduce((n, s) => n + s.weight, 0) / total) * 100);
  const doneCount = steps.filter((s) => s.done).length;
  const display = profile.name || account.split("@")[0];

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 pb-16 pt-8 sm:px-8 lg:grid-cols-[380px_1fr]">
      <aside className="space-y-4 lg:sticky lg:top-8 lg:self-start">
        <div className="rounded-2xl border border-line bg-paper p-6">
          <div className="relative inline-block">
            <span className="flex h-24 w-24 items-center justify-center rounded-full bg-verde font-display text-4xl font-bold text-on-verde ring-4 ring-niebla">{display[0]?.toUpperCase()}</span>
            <span className="absolute -bottom-1 -right-2 rounded-full bg-ink px-2 py-0.5 text-xs font-bold text-paper">{pct}%</span>
          </div>
          <h1 className="mt-4 break-words font-display text-3xl font-bold tracking-tight">{display}</h1>
          <p className="mt-1 break-all text-sm text-muted">{account} · Signed in with email</p>
        </div>
        <div className="rounded-2xl border border-line bg-paper p-5">
          <div className="flex justify-between text-sm">
            <span className="font-semibold">{pct}% complete</span>
            <span className="text-muted">
              {doneCount} of {steps.length}
            </span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-niebla">
            <div className="h-2 rounded-full bg-verde transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-muted">Next steps</p>
          <ul className="mt-2 divide-y divide-line rounded-xl border border-line">
            {steps
              .filter((s) => !s.done)
              .slice(0, 8)
              .map((s) => (
                <li key={s.label}>
                  <Link href={s.href} className="flex items-center gap-3 px-3 py-3 text-sm hover:bg-niebla">
                    <span className="h-5 w-5 rounded-full border-2 border-dashed border-line" />
                    <span className="flex-1">{s.label}</span>
                    <span className="text-xs text-muted">+{Math.round((s.weight / total) * 100)}%</span>
                    <Icon name="arrow" className="h-4 w-4 text-muted" />
                  </Link>
                </li>
              ))}
            {doneCount === steps.length && <li className="px-3 py-3 text-sm text-verde">All done. Nice.</li>}
          </ul>
          <button type="button" onClick={() => setAccount("")} className="mt-4 text-sm font-medium underline underline-offset-4">
            Sign out
          </button>
        </div>
      </aside>

      <div>
        <Eyebrow>Your profile</Eyebrow>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-4xl font-bold tracking-tight">{display}</h2>
            <p className="mt-2 max-w-xl text-muted">What we match on shapes your matches and alerts. The rest is what startups see when you share your profile.</p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">What we match you on</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
              <Icon name="lock" className="h-4 w-4" /> Private. Only used to pick your matches.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm">
              <b>{matchingJobs(prefs).length}</b> <span className="text-muted">roles match you</span>
            </span>
            <Link href="/radar/onboarding" className="rounded-xl border border-line bg-paper px-4 py-2 text-sm font-semibold hover:border-ink">
              Edit preferences
            </Link>
          </div>
        </div>
        <dl className="mt-3 divide-y divide-line rounded-2xl border border-line bg-paper">
          {PREF_ROWS.map((r) => {
            const v = prefValue(prefs, r.key);
            return (
              <div key={r.key} className="flex items-center gap-4 px-5 py-4 text-sm">
                <dt className="flex w-40 shrink-0 items-center gap-3 font-medium">
                  <Icon name={r.icon} className="h-5 w-5 text-muted" /> {r.label}
                </dt>
                <dd className={`min-w-0 flex-1 truncate ${v ? "" : "text-muted"}`}>{v || "Not added yet"}</dd>
                <Link href={`/radar/onboarding?step=${r.step}`} className="font-medium underline underline-offset-4">
                  {v ? "Edit" : "Add"}
                </Link>
              </div>
            );
          })}
        </dl>

        <p className="mt-10 text-xs font-semibold uppercase tracking-[0.16em] text-muted">What startups see</p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
          <Icon name="eye" className="h-4 w-4" /> Shown when you share your profile. Your name stays hidden until you accept an invite.
        </p>
        <dl className="mt-3 divide-y divide-line rounded-2xl border border-line bg-paper">
          {PROFILE_ROWS.map((r) => (
            <div key={r.key} id={`profile-${r.key}`} className="flex scroll-mt-8 items-center gap-4 px-5 py-4 text-sm">
              <dt className="flex w-40 shrink-0 items-center gap-3 font-medium">
                <Icon name={r.icon} className="h-5 w-5 text-muted" /> {r.label}
              </dt>
              {editing === r.key ? (
                <form
                  className="flex flex-1 gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setProfile((p) => ({ ...p, [r.key]: draft.trim() }));
                    setEditing(null);
                  }}
                >
                  <label htmlFor={`pf-${r.key}`} className="sr-only">
                    {r.label}
                  </label>
                  <input id={`pf-${r.key}`} autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={r.placeholder} className={`${inputCls} py-2 text-sm`} />
                  <button type="submit" className="rounded-lg bg-verde px-3 font-semibold text-on-verde">
                    Save
                  </button>
                </form>
              ) : (
                <>
                  <dd className={`min-w-0 flex-1 truncate ${profile[r.key] ? "" : "text-muted"}`}>
                    {profile[r.key] ? (
                      <>
                        {profile[r.key]}
                        {r.key === "name" && <span className="text-muted"> · shown only after you accept</span>}
                      </>
                    ) : r.key === "work" ? (
                      r.placeholder
                    ) : (
                      "Not added yet"
                    )}
                  </dd>
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(profile[r.key]);
                      setEditing(r.key);
                    }}
                    className="font-medium underline underline-offset-4"
                  >
                    {profile[r.key] ? "Edit" : "Add"}
                  </button>
                </>
              )}
            </div>
          ))}
        </dl>
        <p className="mt-6 text-xs text-muted">Saved in this browser only. {STARTUPS.length} startups and {STEPS.length} onboarding questions in this sample.</p>
      </div>
    </div>
  );
}
