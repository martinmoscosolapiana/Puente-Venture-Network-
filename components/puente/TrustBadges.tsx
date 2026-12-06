"use client";

import { LABELS, formatDate, formatUsd, type PStartup } from "@/lib/puente/model";
import { Icon } from "@/components/radar/ui";
import { useTx } from "./bits";

/**
 * Public facts that help someone judge a startup before applying. Every fact either has a date or is
 * left out; nothing here says a startup is "safe", only what is known and when.
 */
export function TrustBadges({ s }: { s: PStartup }) {
  const { tx, locale } = useTx();
  const d = (x: string | null) => formatDate(x, locale);
  const rows: { label: string; value: React.ReactNode }[] = [];
  if (s.funding_stage) rows.push({ label: tx("Etapa", "Stage"), value: LABELS.stage[s.funding_stage][locale] });
  if (s.last_round_amount_usd || s.last_round_date)
    rows.push({
      label: tx("Última ronda conocida", "Last known round"),
      value: [s.last_round_amount_usd ? formatUsd(s.last_round_amount_usd) : tx("Monto no público", "Amount not public"), s.last_round_date && d(s.last_round_date)].filter(Boolean).join(" · "),
    });
  if (s.investors.length) rows.push({ label: tx("Inversionistas", "Investors"), value: <Chips items={s.investors} /> });
  if (s.accelerators.length) rows.push({ label: tx("Aceleradoras", "Accelerators"), value: <Chips items={s.accelerators} /> });
  if (s.team_size_range) rows.push({ label: tx("Tamaño del equipo", "Team size"), value: tx(`${s.team_size_range} personas`, `${s.team_size_range} people`) });
  if (s.founded_year) rows.push({ label: tx("Fundada", "Founded"), value: String(s.founded_year) });

  return (
    <section aria-labelledby="trust-h" className="rounded-2xl border border-line bg-paper p-4 sm:p-5">
      <h2 id="trust-h" className="font-display text-lg font-semibold">{tx("Lo que sabemos de esta startup", "What we know about this startup")}</h2>

      <div className="mt-3 flex flex-wrap gap-2">
        {s.hiring_now && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-green-soft px-3 py-1 text-sm font-semibold text-verde">
            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
            {s.open_jobs === 1 ? tx("Contratando ahora · 1 empleo", "Hiring now · 1 job") : tx(`Contratando ahora · ${s.open_jobs} empleos`, `Hiring now · ${s.open_jobs} jobs`)}
          </span>
        )}
        {s.verified_by_puente_date && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-niebla px-3 py-1 text-sm text-ink">
            <Icon name="check" className="h-4 w-4 text-verde" />
            {tx("Verificado por Puente", "Verified by Puente")} · {d(s.verified_by_puente_date)}
          </span>
        )}
      </div>

      {s.status_note && (
        <p className="mt-3 rounded-xl border border-sol/60 bg-sol/10 p-3 text-sm">
          <span className="font-semibold">{tx("Nota", "Note")}{s.status_note_date ? ` (${d(s.status_note_date)})` : ""}: </span>
          {s.status_note}
        </p>
      )}

      {rows.length > 0 && (
        <dl className="mt-4 divide-y divide-line">
          {rows.map((r) => (
            <div key={r.label} className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-[12rem_1fr]">
              <dt className="text-sm text-muted">{r.label}</dt>
              <dd className="text-sm font-medium text-ink">{r.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <p className="mt-4 text-xs leading-relaxed text-muted">
        {tx(
          "Datos públicos (prensa, sitio de la empresa) revisados en la fecha indicada. Son contexto para decidir, no una garantía sobre la empresa.",
          "Public data (press, the company's site) checked on the date shown. It's context to help you decide, not a guarantee about the company.",
        )}
        {s.sources.length > 0 && (
          <>
            {" "}
            {tx("Fuentes:", "Sources:")}{" "}
            {s.sources.slice(0, 4).map((u, i) => (
              <span key={u}>
                {i > 0 && ", "}
                <a href={u} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                  {host(u)}
                </a>
              </span>
            ))}
          </>
        )}
      </p>
    </section>
  );
}

function host(u: string) {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return u;
  }
}

function Chips({ items }: { items: string[] }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      {items.map((x) => (
        <span key={x} className="rounded-md bg-niebla px-2 py-0.5 text-xs font-medium text-ink">
          {x}
        </span>
      ))}
    </span>
  );
}

/** One-line version for job cards. */
export function TrustLine({ s }: { s: PStartup }) {
  const { tx, locale } = useTx();
  const bits = [
    s.funding_stage && LABELS.stage[s.funding_stage][locale],
    s.last_round_date && tx(`Ronda ${formatDate(s.last_round_date, locale)}`, `Round ${formatDate(s.last_round_date, locale)}`),
    s.accelerators[0],
  ].filter(Boolean);
  return bits.length ? <span className="text-xs text-muted">{bits.join(" · ")}</span> : null;
}
