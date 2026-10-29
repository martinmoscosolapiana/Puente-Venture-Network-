"use client";

import { AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { IntroModal } from "@/components/app/IntroModal";
import { BrandCover, StartupLogo } from "@/components/brand/Brand";
import { SampleTag } from "@/components/SampleTag";
import { Disclaimer, VerifiedBadge } from "@/components/Trust";
import { useDemoStore, type PipelineColumn } from "@/lib/demo-store";
import { compactUSD } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import type { StartupMemberView } from "@/types";
import { CityLabel, SectorChip, StageChip } from "./StartupCard";

const monthLabel = (d: string, locale: "en" | "es") =>
  new Date(`${d}-01T00:00:00Z`).toLocaleDateString(locale === "es" ? "es-CO" : "en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

/** A startup's profile as investors see it. `preview` hides the actions (the founder's own view). */
export function StartupProfile({ s, preview = false }: { s: StartupMemberView; preview?: boolean }) {
  const { t, pick, locale } = useI18n();
  const store = useDemoStore();
  const router = useRouter();
  const [modal, setModal] = useState<null | "intro" | "message">(null);
  const [note, setNote] = useState("");
  const col = store.pipeline[s.id];
  const m = s.members;

  const send = () => {
    const id = store.contact(s.id, note, modal === "intro");
    setModal(null);
    setNote("");
    router.push(`/app/investor/inbox?c=${id}`);
  };

  return (
    <article className="overflow-hidden rounded-3xl border border-line bg-surface">
      <div className="relative h-40 sm:h-52">
        <BrandCover brand={s.brand} id={`p-${s.id}`} className="h-full w-full" />
        {s.raising && <span className="absolute right-0 top-4 rounded-l-full bg-maiz py-1.5 pl-4 pr-3 text-xs font-bold uppercase tracking-wider text-[#1b1a17] shadow">{t("platform.raisingNow")}</span>}
      </div>
      <div className="px-5 pb-6 sm:px-8">
        <div data-demo="profile-overview">
        <div className="relative z-10 -mt-10 flex flex-wrap items-end justify-between gap-4" data-demo="profile-header">
          <StartupLogo name={s.name} brand={s.brand} size={88} className="ring-4 ring-surface" />
          {!preview && (
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setModal("intro")} className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper">{t("platform.requestIntro")}</button>
              <button type="button" onClick={() => setModal("message")} className="rounded-full border border-ink/20 px-4 py-2 text-sm font-medium">{t("platform.message")}</button>
              <select
                aria-label={t("platform.pipeline")}
                value={col ?? ""}
                onChange={(e) => store.moveInPipeline(s.id, (e.target.value || null) as PipelineColumn | null)}
                className="rounded-full border border-line bg-paper px-3 py-2 text-sm"
              >
                <option value="">{t("platform.saveToPipeline")}</option>
                {(["watching", "talking", "passed"] as const).map((c) => (
                  <option key={c} value={c}>{t(`platform.col.${c}`)}</option>
                ))}
              </select>
            </div>
          )}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <h1 className="text-3xl font-semibold">{s.name}</h1>
          <VerifiedBadge verifiedAt={s.verifiedAt} />
          <SampleTag />
        </div>
        <p className="mt-2 max-w-2xl text-lg">{pick(s.description)}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <SectorChip sector={s.sector} />
          <StageChip stage={s.stage} />
          <CityLabel city={`${s.city}, ${s.department}`} />
          <span className="text-[11px] text-muted">· {t("fields.founded")} {s.founded} · {t("fields.team")} {s.teamSize}</span>
        </div>

        <ul className="mt-6 grid gap-3 sm:grid-cols-3" data-demo="profile-metrics">
          {m.metrics.map((x) => (
            <li key={x.value + pick(x.label)} className="rounded-2xl bg-paper p-4">
              <p className="font-serif text-3xl font-semibold" style={{ color: "var(--ink)" }}>{x.value}</p>
              <p className="mt-1 text-sm text-muted">{pick(x.label)}</p>
            </li>
          ))}
        </ul>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_20rem]">
          <div className="space-y-8">
            <section>
              <h2 className="text-lg font-semibold">{t("platform.traction")}</h2>
              <ol className="mt-3 space-y-0 border-l-2 pl-5" style={{ borderColor: s.brand.primary }}>
                {m.timeline.map((e) => (
                  <li key={e.date} className="relative pb-4">
                    <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full ring-4 ring-surface" style={{ background: s.brand.primary }} aria-hidden />
                    <p className="text-xs font-medium uppercase tracking-wider text-muted">{monthLabel(e.date, locale)}</p>
                    <p className="text-sm">{pick(e.text)}</p>
                  </li>
                ))}
              </ol>
            </section>
            <section>
              <h2 className="text-lg font-semibold">{t("fields.team")}</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {m.founders.map((f) => (
                  <li key={f.name} className="flex items-center gap-3 rounded-xl border border-line p-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white" style={{ background: s.brand.primary }} aria-hidden>
                      {f.name.split(" ").slice(0, 2).map((w) => w[0]).join("")}
                    </span>
                    <div className="text-sm">
                      <p className="font-medium">{f.name}</p>
                      <p className="text-xs text-muted">
                        {f.role}
                        {f.fullTime ? ` · ${t("form.fullTime")}` : ""}
                        {f.diaspora ? ` · ${t("fields.diaspora")}` : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-muted">{t("fields.inColombia", { pct: m.teamInColombiaPct })} · {t("fields.revenueBand")}: {t(`revenueBands.${m.revenueBand}`)}</p>
            </section>
          </div>

          <aside className="space-y-4">
            <section className="rounded-2xl border border-line p-4" data-demo="profile-round">
              <h2 className="font-semibold">{t("platform.round")}</h2>
              {s.raising && m.roundSizeUSD ? (
                <>
                  <p className="mt-2 font-serif text-3xl font-semibold">US${compactUSD(m.roundSizeUSD, locale)}</p>
                  <p className="text-xs text-muted">{t(`stages.${s.stage}`)}</p>
                  {m.useOfFunds && <p className="mt-3 text-sm">{pick(m.useOfFunds)}</p>}
                  <p className="mt-3 text-xs text-muted">{t("platform.raisedSoFar", { amount: m.fundingRaisedUSD ? `US$${compactUSD(m.fundingRaisedUSD, locale)}` : "—" })}</p>
                </>
              ) : (
                <p className="mt-2 text-sm text-muted">{t("platform.notRaising")}</p>
              )}
            </section>
            <section className="rounded-2xl border border-dashed border-line p-4">
              <h2 className="flex items-center gap-2 font-semibold">
                <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                  <rect x="4" y="9" width="12" height="8" rx="1.5" />
                  <path d="M7 9V6.5a3 3 0 0 1 6 0V9" />
                </svg>
                {t("platform.documents")}
              </h2>
              <p className="mt-2 text-sm text-muted">{t("platform.documentsBody")}</p>
            </section>
            <Disclaimer />
          </aside>
        </div>
      </div>

      <AnimatePresence>
        {modal && (
          <IntroModal
            name={s.name}
            note={note}
            onNote={setNote}
            onSend={send}
            onCancel={() => setModal(null)}
          />
        )}
      </AnimatePresence>
    </article>
  );
}
