"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Disclaimer } from "@/components/Trust";
import { fromUSD } from "@/lib/config";
import { useDemo } from "@/lib/demo";
import { fromQuery, isActive, matches, parseRange, toQuery, type FilterSpec, type FilterState } from "@/lib/filters";
import { compactUSD } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { RangeSlider } from "./RangeSlider";

/*
 * A filtered member search. Filters live in the URL (shareable) and are remembered per user
 * in this browser. Rendered only for logged-in members.
 */

interface Props<T> {
  /** Used for the storage key: "startups", "investors" or "incubators". */
  kind: string;
  title: string;
  items: T[];
  specs: FilterSpec<T>[];
  renderItem: (item: T) => React.ReactNode;
}

const TABS = [
  { href: "/members/startups", key: "search.tabStartups" },
  { href: "/members/investors", key: "search.tabInvestors" },
  { href: "/members/incubators", key: "search.tabIncubators" },
];

export function DirectorySearch<T>({ kind, title, items, specs, renderItem }: Props<T>) {
  const { t, locale } = useI18n();
  const demo = useDemo();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const keys = useMemo(() => [...specs.map((s) => s.key), "cur"], [specs]);
  const storageKey = `puente.filters.${demo.userId ?? "anon"}.${kind}`;
  const state: FilterState = useMemo(() => fromQuery(params, keys), [params, keys]);
  const [panelOpen, setPanelOpen] = useState(false);
  const currency = state.cur === "COP" ? "COP" : "USD";

  // Filters in the URL (including a shared link) become this user's remembered search.
  useEffect(() => {
    const q = toQuery(state);
    if (!q) return;
    try {
      localStorage.setItem(storageKey, q);
    } catch {
      /* ignore */
    }
  }, [state, storageKey]);

  // No filters in the URL: restore this user's last filters for this search.
  useEffect(() => {
    if ([...params.keys()].some((k) => keys.includes(k))) return;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) router.replace(`${pathname}?${saved}`, { scroll: false });
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  const update = (patch: FilterState) => {
    const next = { ...state, ...patch };
    for (const k of Object.keys(next)) if (next[k] === "") delete next[k];
    const q = toQuery(next);
    try {
      localStorage.setItem(storageKey, q);
    } catch {
      /* ignore */
    }
    router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
  };

  const reset = () => {
    try {
      localStorage.removeItem(storageKey);
    } catch {
      /* ignore */
    }
    router.replace(pathname, { scroll: false });
  };

  const results = useMemo(() => items.filter((x) => matches(x, specs, state)), [items, specs, state]);
  const activeCount = specs.filter((s) => s.kind !== "check" && isActive(s, state)).length;

  const money = (usd: number) => (currency === "COP" ? `COP ${compactUSD(fromUSD(usd, "COP"), locale)}` : `US$${compactUSD(usd, locale)}`);

  function control(spec: FilterSpec<T>) {
    const v = state[spec.key] ?? "";
    switch (spec.kind) {
      case "multi": {
        const sel = v ? v.split(",") : [];
        return (
          <div className="flex flex-wrap gap-1.5">
            {spec.options.map((o) => {
              const on = sel.includes(o.value);
              return (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => update({ [spec.key]: (on ? sel.filter((x) => x !== o.value) : [...sel, o.value]).join(",") })}
                  className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${on ? "border-green bg-green-soft text-green" : "border-line hover:border-ink/30"}`}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
        );
      }
      case "tri":
        return (
          <div className="inline-flex rounded-full border border-line p-0.5 text-xs">
            {(["", "yes", "no"] as const).map((o) => (
              <button
                key={o || "any"}
                type="button"
                aria-pressed={v === o}
                onClick={() => update({ [spec.key]: o })}
                className={`rounded-full px-3 py-1 ${v === o ? "bg-ink text-paper" : "text-muted"}`}
              >
                {o ? t(`common.${o}`) : t("search.any")}
              </button>
            ))}
          </div>
        );
      case "range": {
        const r = parseRange(v) ?? [spec.min, spec.max];
        return (
          <div>
            {spec.money && (
              <div className="mb-2 inline-flex rounded-full border border-line p-0.5 text-[11px]">
                {(["USD", "COP"] as const).map((c) => (
                  <button key={c} type="button" aria-pressed={currency === c} onClick={() => update({ cur: c === "USD" ? "" : c })} className={`rounded-full px-2.5 py-0.5 ${currency === c ? "bg-ink text-paper" : "text-muted"}`}>
                    {c}
                  </button>
                ))}
              </div>
            )}
            <RangeSlider
              label={t(spec.label)}
              min={spec.min}
              max={spec.max}
              step={spec.step}
              value={r}
              format={spec.money ? money : (n) => String(n)}
              onChange={([a, b]) => update({ [spec.key]: a <= spec.min && b >= spec.max ? "" : `${a}-${b}` })}
            />
          </div>
        );
      }
      case "check": {
        const on = isActive(spec, state);
        return (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={on} onChange={(e) => update({ [spec.key]: e.target.checked === spec.defaultOn ? "" : e.target.checked ? "1" : "0" })} className="h-4 w-4 accent-[var(--green)]" />
            {t(`${spec.label}Hint`)}
          </label>
        );
      }
      case "select":
        return (
          <select value={v} onChange={(e) => update({ [spec.key]: e.target.value })} className="w-full rounded-lg border border-line bg-paper px-2 py-1.5 text-sm">
            <option value="">{t("search.any")}</option>
            {spec.options.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        );
    }
  }

  if (!demo.active) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-3xl font-semibold">{t("search.membersOnlyTitle")}</h1>
        <p className="mt-3 text-muted">{t("search.membersOnlyBody")}</p>
        <div className="mt-8 flex justify-center gap-3">
          <button type="button" onClick={() => demo.start("founder")} className="rounded-full bg-ink px-5 py-2.5 font-medium text-paper">{t("nav.tryDemo")}</button>
          <Link href="/apply" className="rounded-full border border-ink/20 px-5 py-2.5 font-medium">{t("common.apply")}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:py-10">
      <nav className="flex flex-wrap gap-2" aria-label={t("search.title")}>
        {TABS.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={`rounded-full px-4 py-2 text-sm font-medium ${pathname === tab.href ? "bg-ink text-paper" : "border border-line bg-surface text-muted hover:text-ink"}`}
          >
            {t(tab.key)}
          </Link>
        ))}
      </nav>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">{title}</h1>
          <p className="mt-1 text-sm text-muted" aria-live="polite">{t("search.results", { n: results.length, total: items.length })}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => navigator.clipboard?.writeText(window.location.href)} className="rounded-full border border-line px-3 py-1.5 text-xs">
            {t("search.copyLink")}
          </button>
          <button type="button" onClick={() => setPanelOpen((o) => !o)} className="rounded-full border border-line px-3 py-1.5 text-xs lg:hidden">
            {t("search.filters")} {activeCount > 0 && `(${activeCount})`}
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[18rem_1fr]">
        <aside className={`${panelOpen ? "block" : "hidden"} space-y-5 rounded-2xl border border-line bg-surface p-4 lg:block lg:self-start`}>
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">{t("search.filters")}</p>
            <button type="button" onClick={reset} className="text-xs text-muted underline underline-offset-2 hover:text-ink">{t("search.reset")}</button>
          </div>
          {specs.map((spec) => (
            <div key={spec.key}>
              {spec.kind !== "check" && <p className="mb-1.5 text-xs font-medium uppercase tracking-wider text-muted">{t(spec.label)}</p>}
              {control(spec)}
            </div>
          ))}
          <p className="border-t border-line pt-3 text-[11px] text-muted">{t("search.howFiltersWork")}</p>
        </aside>

        <div>
          {results.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line p-10 text-center text-muted">
              <p>{t("search.empty")}</p>
              <button type="button" onClick={reset} className="mt-3 text-sm underline underline-offset-2">{t("search.reset")}</button>
            </div>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">{results.map((x, i) => <li key={i}>{renderItem(x)}</li>)}</ul>
          )}
          <Disclaimer className="mt-6" />
        </div>
      </div>
    </div>
  );
}
