"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo } from "react";
import { fromUSD } from "@/lib/config";
import { useDemo } from "@/lib/demo";
import { fromQuery, isActive, matches, parseRange, toQuery, type FilterSpec, type FilterState } from "@/lib/filters";
import { compactUSD } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { RangeSlider } from "./RangeSlider";

/**
 * Filter state kept in the URL (shareable) and remembered per user in this browser.
 * `preserve` lists other query keys the page uses (e.g. "view") so updates keep them.
 */
export function useFilters<T>(kind: string, items: T[], specs: FilterSpec<T>[], preserve: string[] = []) {
  const demo = useDemo();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const keys = useMemo(() => [...specs.map((s) => s.key), "cur"], [specs]);
  const storageKey = `puente.filters.${demo.userId ?? "anon"}.${kind}`;
  const state: FilterState = useMemo(() => fromQuery(params, keys), [params, keys]);
  const kept = useMemo(() => fromQuery(params, preserve), [params, preserve]);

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
      if (saved) router.replace(`${pathname}?${toQuery({ ...kept, ...Object.fromEntries(new URLSearchParams(saved)) })}`, { scroll: false });
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  const go = (next: FilterState) => {
    const q = toQuery({ ...kept, ...next });
    router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
  };

  const update = (patch: FilterState) => {
    const next = { ...state, ...patch };
    for (const k of Object.keys(next)) if (next[k] === "") delete next[k];
    try {
      localStorage.setItem(storageKey, toQuery(next));
    } catch {
      /* ignore */
    }
    go(next);
  };

  const reset = () => {
    try {
      localStorage.removeItem(storageKey);
    } catch {
      /* ignore */
    }
    go({});
  };

  const results = useMemo(() => items.filter((x) => matches(x, specs, state)), [items, specs, state]);
  const activeCount = specs.filter((s) => s.kind !== "check" && isActive(s, state)).length;
  return { state, update, reset, results, activeCount };
}

export function FilterPanel<T>({
  specs,
  state,
  update,
  reset,
  className = "",
}: {
  specs: FilterSpec<T>[];
  state: FilterState;
  update: (patch: FilterState) => void;
  reset: () => void;
  className?: string;
}) {
  const { t, locale } = useI18n();
  const currency = state.cur === "COP" ? "COP" : "USD";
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
                  data-demo={`filter-${spec.key}-${o.value}`}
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
              <button key={o || "any"} type="button" aria-pressed={v === o} onClick={() => update({ [spec.key]: o })} className={`rounded-full px-3 py-1 ${v === o ? "bg-ink text-paper" : "text-muted"}`}>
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
      case "check":
        return (
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isActive(spec, state)}
              onChange={(e) => update({ [spec.key]: e.target.checked === spec.defaultOn ? "" : e.target.checked ? "1" : "0" })}
              className="h-4 w-4 accent-[var(--green)]"
            />
            {t(`${spec.label}Hint`)}
          </label>
        );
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

  return (
    <aside className={`space-y-5 rounded-2xl border border-line bg-surface p-4 ${className}`} data-demo="filters">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">{t("search.filters")}</p>
        <button type="button" onClick={reset} className="text-xs text-muted underline underline-offset-2 hover:text-ink">{t("search.reset")}</button>
      </div>
      {specs.map((spec) => (
        <div key={spec.key} data-demo={`filter-${spec.key}`}>
          {spec.kind !== "check" && <p className="mb-1.5 text-xs font-medium uppercase tracking-wider text-muted">{t(spec.label)}</p>}
          {control(spec)}
        </div>
      ))}
      <p className="border-t border-line pt-3 text-[11px] text-muted">{t("search.howFiltersWork")}</p>
    </aside>
  );
}
