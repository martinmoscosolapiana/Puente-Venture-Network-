"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { EXAMPLE_PINS, type ExamplePin } from "@/content/network-examples";
import { COLOMBIA_PATH, OUTLINE_VIEWBOX } from "@/lib/colombia-outline";
import { useI18n } from "@/lib/i18n";
import { PIN_COLOR } from "./NetworkMapGL";

const NetworkMapGL = dynamic(() => import("./NetworkMapGL"), { ssr: false, loading: () => <Placeholder /> });

function Placeholder() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-niebla">
      <svg viewBox={OUTLINE_VIEWBOX} className="h-4/5 opacity-40" aria-hidden>
        <path d={COLOMBIA_PATH} fill="var(--paper)" stroke="var(--verde)" strokeWidth="2" />
      </svg>
    </div>
  );
}

/** The public network map: illustrative example roles only, clearly labelled. Loads when scrolled into view. */
export function NetworkMapSection() {
  const { t, pick } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [selected, setSelected] = useState<ExamplePin | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const abroad = EXAMPLE_PINS.filter((p) => p.kind === "diaspora");
  const legend: [ExamplePin["kind"], string][] = [
    ["founder", t("site.network.legendFounder")],
    ["diaspora", t("site.network.legendDiaspora")],
    ["investor", t("site.network.legendInvestor")],
  ];

  return (
    <section id="red" className="scroll-mt-20 bg-niebla">
      <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold sm:text-4xl">{t("site.network.title")}</h1>
            <p className="mt-2 max-w-2xl text-muted">{t("site.network.body")}</p>
          </div>
          <Link href="/apply" className="rounded-full bg-verde px-5 py-3 font-semibold text-on-verde shadow-sm transition hover:bg-verde-hover">
            {t("site.network.cta")}
          </Link>
        </div>

        <p className="mt-6 inline-flex items-center rounded-full border border-dashed border-verde bg-paper px-3 py-1 text-xs font-semibold uppercase tracking-wider text-verde">
          {t("site.network.exampleLabel")}
        </p>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_19rem]">
          <div>
            <div ref={ref} className="relative h-[26rem] overflow-hidden rounded-3xl border border-line bg-paper sm:h-[32rem]">
              {visible ? <NetworkMapGL pins={EXAMPLE_PINS} selected={selected?.id ?? null} onSelect={setSelected} /> : <Placeholder />}
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {legend.map(([k, label]) => (
                <li key={k} className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full" style={{ background: PIN_COLOR[k] }} aria-hidden />
                  {label}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-muted" aria-live="polite">
              {selected
                ? `${t("site.network.exampleLabel")}: ${pick(selected.role)} · ${selected.from ? `${pick(selected.from)} → ` : ""}${selected.city}`
                : null}
            </p>
          </div>

          <aside className="rounded-3xl border border-line bg-paper p-5">
            <h2 className="text-lg font-bold">{t("site.network.abroadTitle")}</h2>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-verde">{t("site.network.exampleLabel")}</p>
            <ul className="mt-4 space-y-2">
              {abroad.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(p)}
                    aria-pressed={selected?.id === p.id}
                    className={`w-full rounded-2xl border px-3 py-2.5 text-left text-sm transition ${selected?.id === p.id ? "border-verde bg-niebla" : "border-line hover:border-verde"}`}
                  >
                    <span className="block font-semibold">{pick(p.role)}</span>
                    <span className="block text-muted">
                      {pick(p.from!)} → {p.city}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        </div>
        <p className="mt-4 text-xs text-muted">{t("footer.mapData")}</p>
      </div>
    </section>
  );
}
