/*
 * Search filters as data. Filters combine with AND; options inside one filter combine with OR.
 * State is a flat Record<string, string> so it maps one-to-one onto URL query parameters:
 *   multi  "a,b"        tri    "yes" | "no"       range  "min-max"
 *   check  "1" | "0"    select a single value
 */

export type FilterState = Record<string, string>;

interface Base {
  key: string;
  /** Locale key for the label. */
  label: string;
}

export interface MultiFilter<T> extends Base {
  kind: "multi";
  options: { value: string; label: string }[];
  get: (item: T) => string | string[] | null | undefined;
}

export interface TriFilter<T> extends Base {
  kind: "tri";
  get: (item: T) => boolean | null | undefined;
}

export interface RangeFilter<T> extends Base {
  kind: "range";
  min: number;
  max: number;
  step: number;
  /** Values are compared in this unit (e.g. USD). */
  get: (item: T) => number | null | undefined;
  /** Shows a USD/COP switch; values stay in USD in the URL. */
  money?: boolean;
}

export interface CheckFilter<T> extends Base {
  kind: "check";
  defaultOn: boolean;
  test: (item: T) => boolean;
}

export interface SelectFilter<T> extends Base {
  kind: "select";
  options: { value: string; label: string }[];
  test: (item: T, value: string) => boolean;
}

export type FilterSpec<T> = MultiFilter<T> | TriFilter<T> | RangeFilter<T> | CheckFilter<T> | SelectFilter<T>;

export const parseRange = (s: string | undefined): [number, number] | null => {
  const m = s?.match(/^(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)$/);
  return m ? [Number(m[1]), Number(m[2])] : null;
};

export function isActive<T>(spec: FilterSpec<T>, state: FilterState) {
  const v = state[spec.key];
  if (spec.kind === "check") return v == null ? spec.defaultOn : v === "1";
  if (spec.kind === "range") {
    const r = parseRange(v);
    return !!r && (r[0] > spec.min || r[1] < spec.max);
  }
  return !!v;
}

export function matches<T>(item: T, specs: FilterSpec<T>[], state: FilterState) {
  return specs.every((spec) => {
    if (!isActive(spec, state)) return true;
    const v = state[spec.key];
    switch (spec.kind) {
      case "multi": {
        const wanted = v.split(",");
        const got = spec.get(item);
        const list = got == null ? [] : Array.isArray(got) ? got : [got];
        return list.some((x) => wanted.includes(x));
      }
      case "tri": {
        const got = spec.get(item);
        return got != null && got === (v === "yes");
      }
      case "range": {
        const [lo, hi] = parseRange(v)!;
        const got = spec.get(item);
        // The top of the slider means "and above".
        return got != null && got >= lo && (hi >= spec.max || got <= hi);
      }
      case "check":
        return spec.test(item);
      case "select":
        return spec.test(item, v);
    }
  });
}

export function toQuery(state: FilterState) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(state)) if (v !== "") p.set(k, v);
  return p.toString();
}

export function fromQuery(params: URLSearchParams, keys: string[]): FilterState {
  const out: FilterState = {};
  for (const k of keys) {
    const v = params.get(k);
    if (v != null) out[k] = v;
  }
  return out;
}

/** Unique, sorted options taken from the data itself (cities, programme names, languages…). */
export function optionsFrom<T>(items: T[], get: (x: T) => string | string[] | null | undefined, label: (v: string) => string = (v) => v) {
  const set = new Set<string>();
  for (const x of items) {
    const v = get(x);
    if (Array.isArray(v)) v.forEach((y) => set.add(y));
    else if (v) set.add(v);
  }
  return [...set].sort((a, b) => a.localeCompare(b, "es")).map((value) => ({ value, label: label(value) }));
}
