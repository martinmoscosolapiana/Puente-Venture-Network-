"use client";

import Link from "next/link";
import type { PJob, PStartup } from "@/lib/puente/model";
import { CITIES } from "@/lib/radar/data";
import { Icon, Tile } from "@/components/radar/ui";
import { useTx } from "./bits";
import { EmptyJobs, PublicJobCard } from "./JobsBoard";
import { TrustBadges } from "./TrustBadges";
import { WhatsAppShare } from "./WhatsApp";

/** Public startup profile. Extra sections (share, stories, embajadores, questions) are passed in. */
export function StartupProfile({ s, jobs, children }: { s: PStartup; jobs: PJob[]; children?: React.ReactNode }) {
  const { tx } = useTx();
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
      <Link href={`/mapa?startup=${s.id}`} className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <Icon name="arrowLeft" className="h-4 w-4" /> {tx("Mapa de startups", "Startup map")}
      </Link>
      <header className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
        <Tile s={s} size="xl" />
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-3xl font-semibold leading-tight">{s.title}</h1>
          <p className="mt-1 text-muted">
            {s.sector} · {CITIES[s.city]?.name}
            {s.domain && (
              <>
                {" · "}
                <a href={`https://${s.domain}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                  {s.domain}
                </a>
              </>
            )}
          </p>
          {s.about && <p className="mt-3 max-w-2xl leading-relaxed text-ink/90">{s.about}</p>}
          <div className="mt-4">
            <WhatsAppShare kind="startup" id={s.id} path={`/startups/${s.id}`} text={s.open_jobs ? `${s.title} está contratando: ${s.open_jobs === 1 ? "1 empleo verificado" : `${s.open_jobs} empleos verificados`} por Puente.` : `Conoce ${s.title} en Puente.`} />
          </div>
        </div>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_22rem]">
        <section aria-labelledby="jobs-h" className="order-2 lg:order-1">
          <h2 id="jobs-h" className="font-display text-xl font-semibold">
            {tx("Empleos verificados", "Verified jobs")} ({jobs.length})
          </h2>
          <div className="mt-4 grid gap-3">
            {jobs.length ? jobs.map((j) => <PublicJobCard key={j.id} job={j} startup={s} />) : <EmptyJobs filtered={false} />}
          </div>
          {s.careersUrl && (
            <p className="mt-4 text-sm text-muted">
              {tx("Página oficial de empleos:", "Official careers page:")}{" "}
              <a href={s.careersUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                {s.careersUrl.replace(/^https?:\/\//, "")}
              </a>
            </p>
          )}
          {children}
        </section>
        <div className="order-1 lg:order-2">
          <TrustBadges s={s} />
        </div>
      </div>
    </div>
  );
}
