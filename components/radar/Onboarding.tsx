"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/Logo";
import { CITIES, FUNCTIONS, JOBS, SECTORS, startupById, type FunctionKey } from "@/lib/radar/data";
import { matchingJobs, toggleIn, useRadar, type Prefs } from "@/lib/radar/store";
import { Icon, StartupCard, type IconName } from "./ui";

type Opt = { value: string; label: string; hint?: string };
type Step =
  | { key: "roles"; title: string; sub: string }
  | { key: keyof Prefs | "alert"; title: string; sub: string; multi: boolean; options: Opt[] };

const opts = (xs: readonly string[]): Opt[] => xs.map((x) => ({ value: x, label: x }));

export const STEPS: Step[] = [
  { key: "roles", title: "What roles are you after?", sub: "Pick as many as you like." },
  { key: "experience", title: "How much experience do you have?", sub: "Full-time work, internships included.", multi: false, options: opts(["Student", "0–2 years", "2–4 years", "5–9 years", "10+ years"]) },
  { key: "modes", title: "How do you want to work?", sub: "Pick all that work for you.", multi: true, options: opts(["Onsite", "Hybrid", "Remote"]) },
  { key: "cities", title: "Where in Colombia?", sub: "Remote roles always show up too.", multi: true, options: Object.entries(CITIES).map(([k, c]) => ({ value: k, label: c.name, hint: c.region })) },
  { key: "stages", title: "What stage of company?", sub: "Earlier means more ownership; later means more structure.", multi: true, options: [
    { value: "Pre-seed", label: "Pre-seed", hint: "A few people and an idea that's working" },
    { value: "Seed", label: "Seed", hint: "First customers, first real team" },
    { value: "Series A", label: "Series A", hint: "Proven model, growing fast" },
    { value: "Series B", label: "Series B", hint: "Scaling up, more process" },
  ] },
  { key: "sectors", title: "Which industries interest you?", sub: "Skip if you're open to anything.", multi: true, options: opts(SECTORS) },
  { key: "languages", title: "Which languages do you work in?", sub: "Shown on your profile.", multi: true, options: opts(["Spanish", "English", "Bilingual"]) },
  { key: "salary", title: "What's your monthly salary floor?", sub: "Private. Only used to rank your matches.", multi: false, options: opts(["Under COP 3M", "COP 3–6M", "COP 6–10M", "COP 10–16M", "COP 16M+", "Rather not say"]) },
  { key: "status", title: "What are you doing right now?", sub: "So we know what kind of move this is.", multi: false, options: opts(["Studying", "Working at a large company", "Working at a startup", "Freelancing", "Between jobs"]) },
  { key: "start", title: "When could you start?", sub: "No commitment. You can change it any time.", multi: false, options: opts(["Right away", "Within a month", "In 1–3 months", "Just looking"]) },
  { key: "alert", title: "Want new matches by email?", sub: "We'll set up an alert you can change later.", multi: false, options: [
    { value: "daily", label: "Every morning", hint: "New matches as soon as they open" },
    { value: "weekly", label: "Once a week", hint: "A Sunday round-up" },
    { value: "none", label: "No emails", hint: "I'll check Radar myself" },
  ] },
];

const FN_ICON: Record<FunctionKey, IconName> = { founding: "shapes", engineering: "code", product: "layers", design: "sparkle", sales: "briefcase", marketing: "megaphone", operations: "wrench", customer: "user", finance: "building" };

/** Eleven quick questions, with a live count of matching roles beside them. */
export function Onboarding() {
  const router = useRouter();
  const params = useSearchParams();
  const [account] = useRadar("account");
  const [prefs, setPrefs] = useRadar("prefs");
  const [, setAlerts] = useRadar("alerts");
  const [i, setI] = useState(() => Math.min(Math.max(Number(params.get("step") ?? 1) - 1, 0), STEPS.length - 1));
  const [alertChoice, setAlertChoice] = useState("daily");
  const step = STEPS[i];

  const matches = matchingJobs(prefs);
  const startupIds = [...new Set(matches.map((j) => j.startupId))];
  const top = startupIds.slice(0, 3).map((id) => startupById(id)!);

  const isOn = (value: string) => {
    if (step.key === "roles" || step.key === "alert") return step.key === "alert" ? alertChoice === value : false;
    const v = prefs[step.key];
    return Array.isArray(v) ? (v as string[]).includes(value) : v === value;
  };
  const choose = (value: string) => {
    if (step.key === "roles") return;
    if (step.key === "alert") return setAlertChoice(value);
    const key = step.key;
    setPrefs((p) => {
      const cur = p[key];
      return { ...p, [key]: Array.isArray(cur) ? toggleIn(cur as string[], value) : cur === value ? null : value } as Prefs;
    });
  };
  const next = () => {
    if (i < STEPS.length - 1) return setI(i + 1);
    if (alertChoice !== "none") setAlerts((a) => [...a.filter((x) => x.id !== "onboarding"), { id: "onboarding", fn: prefs.roles[0] ?? "any", city: prefs.cities[0] ?? "any", freq: alertChoice as "daily" | "weekly" }]);
    router.push("/radar/matches");
  };

  const groups = [...new Set(FUNCTIONS.map((f) => f.group))];

  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex min-h-dvh flex-col px-6 pt-6 sm:px-12">
        <header className="flex items-center justify-between">
          <Link href="/radar" className="flex items-center gap-2.5">
            <Logo color="var(--verde)" className="h-7 w-auto" />
            <span className="font-display text-xl font-bold tracking-tight">
              puente <span className="text-verde">radar</span>
            </span>
          </Link>
          {account && <span className="hidden truncate text-sm text-muted sm:block">Signed in as {account}</span>}
        </header>

        <div className="mx-auto mt-10 w-full max-w-xl flex-1">
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => (i ? setI(i - 1) : router.push("/radar/join"))} aria-label="Back" className="flex h-9 w-9 items-center justify-center rounded-full bg-paper text-muted ring-1 ring-line hover:text-ink">
              <Icon name="arrowLeft" className="h-4 w-4" />
            </button>
            <div className="flex flex-1 gap-1.5" aria-hidden>
              {STEPS.map((_, k) => (
                <span key={k} className={`h-1 flex-1 rounded-full ${k <= i ? "bg-ink" : "bg-line"}`} />
              ))}
            </div>
            <span className="text-sm text-muted" aria-live="polite">
              {i + 1} of {STEPS.length}
            </span>
          </div>

          <h1 className="mt-10 font-display text-4xl font-bold tracking-tight">{step.title}</h1>
          <p className="mt-2 text-lg text-muted">{step.sub}</p>

          <div className="mt-8 pb-32">
            {step.key === "roles" ? (
              <>
                <div className="grid grid-cols-2 gap-1 rounded-2xl bg-niebla p-1 ring-1 ring-line">
                  {(["Full-time", "Internship"] as const).map((t) => {
                    const on = prefs.jobType === t;
                    return (
                      <button key={t} type="button" aria-pressed={on} onClick={() => setPrefs((p) => ({ ...p, jobType: p.jobType === t ? null : t }))} className={`rounded-xl px-4 py-3 text-center ${on ? "bg-paper shadow-sm" : "text-muted"}`}>
                        <span className="block font-semibold">{t === "Internship" ? "Internships" : t}</span>
                        <span className="block text-xs text-muted">{JOBS.filter((j) => j.type === t).length} roles</span>
                      </button>
                    );
                  })}
                </div>
                {groups.map((g) => (
                  <div key={g} className="mt-7">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">{g}</p>
                    <div className="mt-3 space-y-3">
                      {FUNCTIONS.filter((f) => f.group === g).map((f) => {
                        const on = prefs.roles.includes(f.key);
                        return (
                          <button
                            key={f.key}
                            type="button"
                            aria-pressed={on}
                            onClick={() => setPrefs((p) => ({ ...p, roles: toggleIn(p.roles, f.key) }))}
                            className={`flex w-full gap-4 rounded-2xl border bg-paper p-4 text-left transition-colors ${on ? "border-verde ring-2 ring-verde" : "border-line hover:border-ink"}`}
                          >
                            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${on ? "bg-verde text-on-verde" : "bg-niebla"}`}>
                              <Icon name={on ? "check" : FN_ICON[f.key]} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex justify-between gap-2">
                                <span className="font-display text-lg font-semibold">{f.label}</span>
                                <span className="text-sm text-muted">{JOBS.filter((j) => j.fn === f.key).length} roles</span>
                              </span>
                              <span className="block text-sm text-muted">{f.blurb}</span>
                              <span className="mt-2 flex flex-wrap gap-1.5">
                                {f.examples.map((e) => (
                                  <span key={e} className="rounded-md bg-niebla px-2 py-0.5 text-xs">
                                    {e}
                                  </span>
                                ))}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <div className={`grid gap-3 ${step.options.length > 6 ? "sm:grid-cols-2" : ""}`}>
                {step.options.map((o) => {
                  const on = isOn(o.value);
                  return (
                    <button
                      key={o.value}
                      type="button"
                      aria-pressed={on}
                      onClick={() => choose(o.value)}
                      className={`flex items-center gap-3 rounded-2xl border bg-paper px-4 py-4 text-left transition-colors ${on ? "border-verde ring-2 ring-verde" : "border-line hover:border-ink"}`}
                    >
                      <span className={`flex h-6 w-6 shrink-0 items-center justify-center ${step.multi ? "rounded-md" : "rounded-full"} border-2 ${on ? "border-verde bg-verde text-on-verde" : "border-line"}`}>
                        {on && <Icon name="check" className="h-4 w-4" />}
                      </span>
                      <span>
                        <span className="block font-semibold">{o.label}</span>
                        {o.hint && <span className="block text-sm text-muted">{o.hint}</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="sticky bottom-0 mx-auto w-full max-w-xl bg-gradient-to-t from-crema via-crema to-transparent pb-6 pt-8">
          <button type="button" onClick={next} className="w-full rounded-2xl bg-ink py-4 text-lg font-semibold text-paper transition-opacity hover:opacity-90">
            {i === STEPS.length - 1 ? "See my matches" : <>Continue with {matches.length.toLocaleString()} roles</>}
          </button>
          {i < STEPS.length - 1 && (
            <button type="button" onClick={() => setI(i + 1)} className="mt-2 w-full text-sm text-muted hover:text-ink">
              Skip this one
            </button>
          )}
        </div>
      </div>

      <aside className="sticky top-0 hidden h-dvh p-6 lg:block">
        <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-paper p-10">
          <div className="text-center">
            <p className="font-display text-8xl font-bold tracking-tighter tabular-nums">{matches.length.toLocaleString()}</p>
            <p className="mt-2 text-lg text-muted">
              open roles across <b className="font-semibold text-ink">{startupIds.length}</b> startups
            </p>
          </div>
          <div className="relative mt-10 flex-1 space-y-4 overflow-hidden [mask-image:linear-gradient(to_bottom,black_75%,transparent)]">
            {top.map((s) => (
              <StartupCard key={s.id} s={s} />
            ))}
          </div>
          {startupIds.length > 3 && (
            <p className="pt-4 text-center text-sm text-muted">
              + <b className="text-ink">{startupIds.length - 3}</b> more hiring startups
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}

