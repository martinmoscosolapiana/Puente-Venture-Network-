"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";

/** Batch 1 starts 1 February 2027 at 00:00 in Bogotá (UTC−5). */
export const BATCH_START = Date.UTC(2027, 1, 1, 5, 0, 0);

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}

/** Small live countdown. Renders placeholders until mounted so server and browser HTML match. */
export function Countdown() {
  const { t } = useI18n();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const started = now !== null && now >= BATCH_START;
  const p = now === null ? null : parts(BATCH_START - now);
  const units = ["days", "hours", "minutes", "seconds"] as const;

  return (
    <div className="inline-flex flex-col gap-2">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">{started ? t("site.hero.started") : t("site.hero.countdownLabel")}</p>
      {/* Screen readers get the date once instead of a number that changes every second. */}
      <p className="sr-only">{t("site.hero.startsOn")}</p>
      {!started && (
        <ol className="flex gap-2" aria-hidden>
          {units.map((u) => (
            <li key={u} className="flex min-w-[3.6rem] flex-col items-center rounded-2xl border border-line bg-paper px-2 py-2 shadow-sm">
              <span className="font-display text-2xl font-bold tabular-nums leading-none text-ink sm:text-3xl">{p ? String(p[u]).padStart(2, "0") : "--"}</span>
              <span className="mt-1 text-[0.65rem] font-semibold uppercase tracking-wider text-muted">{t(`site.hero.${u}`)}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
