"use client";

import Link from "next/link";
import type { PJob, PStartup } from "@/lib/puente/model";
import { CITIES } from "@/lib/radar/data";
import { Icon, Tile } from "@/components/radar/ui";
import { JobFacts, SalaryRange, VerifiedBy, useTx } from "./bits";
import { TrustLine } from "./TrustBadges";

export function PublicJobCard({ job, startup }: { job: PJob; startup: PStartup }) {
  const { tx } = useTx();
  return (
    <article className="lift relative flex flex-col gap-3 rounded-2xl border border-line bg-paper p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <Tile s={startup} />
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg font-semibold leading-tight">
            <Link href={`/empleos/${job.id}`} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none">
              {job.title}
            </Link>
          </h3>
          <p className="mt-0.5 text-sm text-muted">
            <span className="text-ink/80">{startup.title}</span> · {job.location || CITIES[startup.city]?.name}
          </p>
          <TrustLine s={startup} />
        </div>
      </div>
      <SalaryRange job={job} />
      <div className="flex flex-wrap gap-1.5">
        <JobFacts job={job} />
      </div>
      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
        <VerifiedBy date={job.verified_at} />
        <span className="flex items-center gap-1 text-sm font-medium">
          {tx("Ver empleo", "View job")} <Icon name="arrow" className="h-4 w-4" />
        </span>
      </div>
    </article>
  );
}

export function EmptyJobs({ filtered, onReset }: { filtered: boolean; onReset?: () => void }) {
  const { tx } = useTx();
  return (
    <div className="rounded-2xl border border-dashed border-line bg-paper p-6 text-center">
      {filtered ? (
        <>
          <p className="font-medium">{tx("Ningún empleo coincide con esos filtros.", "No jobs match those filters.")}</p>
          {onReset && (
            <button type="button" onClick={onReset} className="mt-2 text-sm underline underline-offset-4">
              {tx("Quitar filtros", "Clear filters")}
            </button>
          )}
        </>
      ) : (
        <>
          <p className="font-medium">{tx("Estamos verificando las primeras ofertas.", "We're verifying the first openings.")}</p>
          <p className="mt-1 text-sm text-muted">
            {tx(
              "Solo publicamos empleos de startups que revisamos a mano, con la fecha de verificación. Vuelve pronto.",
              "We only publish jobs from startups we've reviewed by hand, with the date we checked. Check back soon.",
            )}
          </p>
        </>
      )}
    </div>
  );
}
