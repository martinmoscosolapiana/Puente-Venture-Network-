"use client";

import { AnimatePresence, motion } from "framer-motion";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { SECTOR_COLOR, StartupLogo } from "@/components/brand/Brand";
import { DealDetails } from "@/components/map/DealDetails";
import { PlayIcon } from "@/components/PlayIcon";
import { InvestorAvatar } from "@/components/platform/InvestorCard";
import { InvestorsAbroad } from "@/components/platform/InvestorsAbroad";
import { SampleTag } from "@/components/SampleTag";
import { Disclaimer, VerifiedBadge } from "@/components/Trust";
import { COLOMBIA_PATH, OUTLINE_VIEWBOX } from "@/lib/colombia-outline";
import { verifiedDeals } from "@/lib/data";
import { useDirectory } from "@/lib/directory";
import { useI18n } from "@/lib/i18n";
import type { InvestorPublic } from "@/types";
import type { Pin } from "./NetworkMapGL";

const NetworkMapGL = dynamic(() => import("./NetworkMapGL"), { ssr: false, loading: () => <Placeholder /> });

function Placeholder() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-surface">
      <svg viewBox={OUTLINE_VIEWBOX} className="h-4/5 opacity-40" aria-hidden>
        <path d={COLOMBIA_PATH} fill="var(--paper)" stroke="var(--green)" strokeWidth="2" />
      </svg>
    </div>
  );
}

/**
 * The network map on the website, the same map as in the app: sample members (tagged as samples)
 * and verified public deals (real companies, sourced). Public fields only; contact details and
 * intro requests stay locked. The map engine loads when the section scrolls into view.
 */
export function NetworkMapSection() {
  const { t } = useI18n();
  const { pub } = useDirectory();
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [showNetwork, setShowNetwork] = useState(true);
  const [selected, setSelected] = useState<Pin | null>(null);
  const [prompt, setPrompt] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const memberPins = useMemo<Pin[]>(
    () => [
      ...pub.startups.map((m) => ({ kind: "startup" as const, id: m.id, m })),
      ...pub.investors.filter((m) => m.country === "Colombia").map((m) => ({ kind: "investor" as const, id: m.id, m })),
      ...pub.investors.filter((m) => m.diaspora && m.homeCity).map((m) => ({ kind: "diaspora" as const, id: m.id, m })),
    ],
    [pub],
  );
  const dealPins = useMemo<Pin[]>(() => verifiedDeals.map((d) => ({ kind: "deal" as const, id: `deal-${d.id}`, d })), []);
  const pins = useMemo(() => [...(showNetwork ? memberPins : []), ...dealPins], [showNetwork, memberPins, dealPins]);
  const sectors = Array.from(new Set(pub.startups.map((s) => s.sector)));

  const pickAbroad = (inv: InvestorPublic) => setSelected({ kind: inv.diaspora ? "diaspora" : "investor", id: inv.id, m: inv });

  const legend = (
    <>
      {sectors.map((s) => (
        <li key={s} className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: SECTOR_COLOR[s] }} aria-hidden />
          {t(`sectors.${s}`)}
        </li>
      ))}
      <li className="flex items-center gap-1">
        <span className="h-2.5 w-2.5 rotate-45 rounded-sm bg-green" aria-hidden />
        {t("types.investors")}
      </li>
      <li className="flex items-center gap-1">
        <span className="h-2.5 w-2.5 rounded-full bg-ochre" aria-hidden />
        {t("site.network.legendDiaspora")}
      </li>
      <li className="flex items-center gap-1">
        <span className="h-2.5 w-2.5 rotate-45 rounded-sm bg-ink" aria-hidden />
        {t("site.network.legendDeals")} ({dealPins.length})
      </li>
    </>
  );

  return (
    <section id="red" className="scroll-mt-20 border-y border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
        <p className="inline-flex flex-wrap items-center gap-2 rounded-2xl bg-maiz/25 px-3 py-1.5 text-sm font-semibold">
          <span className="h-2 w-2 shrink-0 rounded-full bg-achiote" aria-hidden />
          {t("site.network.urgency")}
        </p>
        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-semibold sm:text-4xl">{t("site.network.title")}</h2>
            <p className="mt-2 max-w-2xl text-muted">{t("site.network.body")}</p>
          </div>
          <button type="button" onClick={() => setPrompt(true)} className="rounded-full bg-ink px-5 py-3 font-medium text-paper shadow-sm transition hover:-translate-y-0.5">
            {t("site.network.cta")} →
          </button>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2.5 rounded-full border border-line bg-paper px-3 py-1.5 text-sm font-medium">
            <button
              type="button"
              role="switch"
              aria-checked={showNetwork}
              aria-labelledby="show-network-label"
              onClick={() => {
                setShowNetwork((v) => !v);
                setSelected(null);
              }}
              className={`relative h-5 w-9 rounded-full transition-colors ${showNetwork ? "bg-green" : "bg-line"}`}
            >
              <span className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${showNetwork ? "translate-x-4" : ""}`} />
            </button>
            <span id="show-network-label">{t("site.network.toggle")}</span>
          </span>
          <span className="inline-flex items-center rounded-full border border-dashed border-ochre px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-ochre">
            {t("site.network.sampleLabel")}
          </span>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_19rem]">
          <div ref={ref} className="relative h-[26rem] overflow-hidden rounded-3xl border border-line bg-paper sm:h-[32rem]">
            {visible ? <NetworkMapGL pins={pins} selected={selected?.id ?? null} onSelect={setSelected} /> : <Placeholder />}
            <ul className="pointer-events-none absolute bottom-3 left-3 hidden max-w-[calc(100%-5rem)] flex-wrap gap-x-2 gap-y-1 rounded-2xl bg-surface/90 px-2.5 py-1.5 text-[11px] shadow backdrop-blur sm:flex">{legend}</ul>
            {/* On larger screens the card sits over the map; on phones it goes below it (see under the map). */}
            <AnimatePresence>
              {selected && (
                <motion.div
                  key={selected.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="absolute right-3 top-3 hidden max-h-[calc(100%-1.5rem)] w-80 overflow-y-auto rounded-2xl border border-line bg-surface p-4 shadow-xl sm:block"
                >
                  <button type="button" onClick={() => setSelected(null)} aria-label={t("common.close")} className="float-right -mr-1 -mt-1 rounded-md p-1 text-muted hover:text-ink">
                    <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M5 5l10 10M15 5L5 15" /></svg>
                  </button>
                  {selected.kind === "deal" ? <DealDetails deal={selected.d} /> : <PinCard pin={selected} />}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {selected && (
            <div className="rounded-2xl border border-line bg-paper p-4 sm:hidden" aria-live="polite">
              <button type="button" onClick={() => setSelected(null)} aria-label={t("common.close")} className="float-right -mr-1 -mt-1 rounded-md p-1 text-muted hover:text-ink">
                <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M5 5l10 10M15 5L5 15" /></svg>
              </button>
              {selected.kind === "deal" ? <DealDetails deal={selected.d} /> : <PinCard pin={selected} />}
            </div>
          )}
          {/* On phones the legend sits under the map, clear of the map credits. */}
          <ul className="-mt-2 flex flex-wrap gap-x-3 gap-y-1 px-1 text-[11px] sm:hidden">{legend}</ul>
          <InvestorsAbroad investors={pub.investors} onSelect={pickAbroad} />
        </div>
        <p className="mt-3 text-xs text-muted">
          {dealPins.length === 0 ? t("site.network.noDeals") : t("site.network.dealsNote")} {t("site.network.footnote")}
        </p>
      </div>

      <AnimatePresence>{prompt && <JoinPrompt onClose={() => setPrompt(false)} />}</AnimatePresence>
    </section>
  );
}

/** A member as logged-out visitors see it: name, sector, city, stage. Contact and intros stay locked. */
function PinCard({ pin }: { pin: Exclude<Pin, { kind: "deal" }> }) {
  const { t } = useI18n();
  const m = pin.m;
  const lines =
    pin.kind === "startup"
      ? { type: t("types.startup"), sector: t(`sectors.${pin.m.sector}`), stage: t(`stages.${pin.m.stage}`), city: `${pin.m.city}, ${pin.m.department}` }
      : {
          type: pin.kind === "diaspora" ? `${t(`investorKinds.${pin.m.kind}`)} · ${t("site.network.legendDiaspora")}` : t(`investorKinds.${pin.m.kind}`),
          sector: pin.m.sectors.map((s) => t(`sectors.${s}`)).join(", "),
          stage: pin.m.stages.map((s) => t(`stages.${s}`)).join(", "),
          city: pin.kind === "diaspora" ? `${pin.m.city} → ${pin.m.homeCity}` : pin.m.city,
        };

  return (
    <div>
      <div className="flex items-center gap-3 pr-6">
        {pin.kind === "startup" ? <StartupLogo name={pin.m.name} brand={pin.m.brand} size={44} /> : <InvestorAvatar inv={pin.m} size={44} />}
        <div className="min-w-0">
          <h3 className="font-semibold leading-tight">{m.name}</h3>
          <p className="text-xs text-muted">{lines.type}</p>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <SampleTag />
        <VerifiedBadge verifiedAt={m.verifiedAt} />
      </div>
      <dl className="mt-3 space-y-1 text-sm">
        {[
          [t("fields.sector"), lines.sector],
          [t("fields.city"), lines.city],
          [t("fields.stage"), lines.stage],
        ].map(([k, v]) => (
          <div key={k} className="grid grid-cols-[5rem_1fr] gap-2">
            <dt className="text-muted">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>

      <div className="relative mt-4 overflow-hidden rounded-xl border border-line">
        <div className="select-none p-3 text-sm blur-[5px]" aria-hidden>
          <p>name@example.com</p>
          <p>+57 300 000 0000</p>
          <span className="mt-2 inline-block rounded-full bg-ink px-3 py-1 text-xs text-paper">{t("platform.requestIntro")}</span>
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-surface/75 p-3 text-center">
          <svg viewBox="0 0 20 20" className="h-5 w-5 text-ink" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
            <rect x="4" y="9" width="12" height="8" rx="1.5" />
            <path d="M7 9V6.5a3 3 0 0 1 6 0V9" />
          </svg>
          <p className="text-sm font-semibold leading-snug">{t("site.network.lock")}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Link href="/apply" className="rounded-full bg-ink px-3 py-1.5 text-xs font-medium text-paper">{t("common.apply")}</Link>
            <Link href="/demo" className="inline-flex items-center gap-1 rounded-full bg-maiz px-3 py-1.5 text-xs font-bold text-[#1b1a17]">
              <PlayIcon className="h-3 w-3" /> {t("site.network.tryDemoAccount")}
            </Link>
          </div>
        </div>
      </div>
      <Disclaimer className="mt-3" />
    </div>
  );
}

/** "Take the 2-minute tour" or "Apply to join", opened by the section's call to action. */
function JoinPrompt({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const first = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <motion.div className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/40 p-3 sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="join-title"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border border-line bg-surface p-6 shadow-2xl"
      >
        <h2 id="join-title" className="text-2xl font-semibold">{t("site.network.promptTitle")}</h2>
        <p className="mt-2 text-sm text-muted">{t("site.network.promptBody")}</p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <Link ref={first} href="/demo" className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-maiz px-5 py-3 font-semibold text-[#1b1a17]">
            <PlayIcon /> {t("site.network.tour")}
          </Link>
          <Link href="/apply" className="flex-1 rounded-full border border-ink/20 px-5 py-3 text-center font-medium">
            {t("site.network.apply")}
          </Link>
        </div>
        <button type="button" onClick={onClose} className="mt-3 w-full text-center text-xs text-muted underline-offset-2 hover:underline">
          {t("common.close")}
        </button>
      </motion.div>
    </motion.div>
  );
}
