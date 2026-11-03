"use client";

import { useI18n } from "@/lib/i18n";

/** Shown on every sample profile, everywhere it appears. `short` says just "Sample" (feed items, programmes). */
export function SampleTag({ className = "", short }: { className?: string; short?: boolean }) {
  const { t } = useI18n();
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border border-dashed border-ochre/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ochre ${className}`}
    >
      {t(short ? "sampleTagShort" : "sampleTag")}
    </span>
  );
}
