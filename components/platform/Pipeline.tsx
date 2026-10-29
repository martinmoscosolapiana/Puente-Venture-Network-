"use client";

import Link from "next/link";
import { StartupLogo } from "@/components/brand/Brand";
import { useDemoStore, type PipelineColumn } from "@/lib/demo-store";
import { useI18n } from "@/lib/i18n";
import { SectorChip } from "./StartupCard";
import { useStartups } from "./useEntities";

const COLS: PipelineColumn[] = ["watching", "talking", "passed"];
const TONE: Record<PipelineColumn, string> = { watching: "bg-caribe", talking: "bg-green", passed: "bg-muted" };

/** Saved startups in three columns. Cards move with buttons (keyboard friendly) instead of drag and drop. */
export function Pipeline() {
  const { t, pick } = useI18n();
  const store = useDemoStore();
  const startups = useStartups();

  return (
    <div className="grid gap-4 md:grid-cols-3" data-demo="pipeline">
      {COLS.map((col, ci) => {
        const items = startups.filter((s) => store.pipeline[s.id] === col);
        return (
          <section key={col} className="rounded-3xl border border-line bg-surface p-4" aria-labelledby={`col-${col}`}>
            <h2 id={`col-${col}`} className="flex items-center gap-2 font-semibold">
              <span className={`h-2.5 w-2.5 rounded-full ${TONE[col]}`} aria-hidden />
              {t(`platform.col.${col}`)}
              <span className="ml-auto text-sm font-normal text-muted">{items.length}</span>
            </h2>
            <ul className="mt-3 space-y-2">
              {items.length === 0 && <li className="rounded-2xl border border-dashed border-line p-4 text-center text-xs text-muted">{t("platform.colEmpty")}</li>}
              {items.map((s) => (
                <li key={s.id} className="rounded-2xl border border-line bg-paper p-3">
                  <Link href={`/app/investor/startups/${s.id}`} className="flex items-center gap-3">
                    <StartupLogo name={s.name} brand={s.brand} size={40} />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{s.name}</span>
                      <span className="block truncate text-xs text-muted">{pick(s.members.highlight)}</span>
                    </span>
                  </Link>
                  <div className="mt-2 flex items-center gap-1">
                    <SectorChip sector={s.sector} />
                    <span className="ml-auto flex gap-1">
                      {ci > 0 && (
                        <button type="button" onClick={() => store.moveInPipeline(s.id, COLS[ci - 1])} className="rounded-full border border-line px-2 py-0.5 text-xs" aria-label={t("platform.moveTo", { col: t(`platform.col.${COLS[ci - 1]}`) })}>
                          ←
                        </button>
                      )}
                      {ci < COLS.length - 1 && (
                        <button type="button" onClick={() => store.moveInPipeline(s.id, COLS[ci + 1])} className="rounded-full border border-line px-2 py-0.5 text-xs" aria-label={t("platform.moveTo", { col: t(`platform.col.${COLS[ci + 1]}`) })}>
                          →
                        </button>
                      )}
                      <button type="button" onClick={() => store.moveInPipeline(s.id, null)} className="rounded-full px-2 py-0.5 text-xs text-muted" aria-label={t("platform.remove")}>
                        ×
                      </button>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
