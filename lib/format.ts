import type { Locale } from "@/types";

/** 150000 -> "150k", 1200000 -> "1.2M" (or "1,2M" in Spanish). */
export function compactUSD(n: number, locale: Locale) {
  const fmt = (v: number) =>
    v.toLocaleString(locale === "es" ? "es-CO" : "en-US", { maximumFractionDigits: v < 10 ? 1 : 0 });
  if (n >= 1_000_000_000) return `${fmt(n / 1_000_000_000)}B`;
  if (n >= 1_000_000) return `${fmt(n / 1_000_000)}M`;
  if (n >= 1_000) return `${fmt(n / 1_000)}k`;
  return fmt(n);
}

/** "2022-05-11" | "2022-05" | "2022" -> a readable date in the current language. */
export function formatDealDate(date: string, locale: Locale) {
  const [y, m, d] = date.split("-").map(Number);
  const tag = locale === "es" ? "es-CO" : "en-GB";
  if (d) return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(tag, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  if (m) return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString(tag, { month: "long", year: "numeric", timeZone: "UTC" });
  return String(y);
}
