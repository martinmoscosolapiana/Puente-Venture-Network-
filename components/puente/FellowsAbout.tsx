"use client";

import { useTx } from "./bits";

export function FellowsAbout() {
  const { tx } = useTx();
  const points = [
    [tx("Para quién", "Who it's for"), tx("Personas con ganas de aprender, con o sin título universitario, que hoy trabajan en otra cosa.", "People keen to learn, with or without a degree, who work in something else today.")],
    [tx("Con quién", "With whom"), tx("Startups verificadas por Puente que se comprometan a abrir roles para fellows.", "Startups verified by Puente that commit to opening roles for fellows.")],
    [tx("Qué sabemos hoy", "What we know today"), tx("Es un piloto pequeño. La duración, los cupos y el apoyo los anunciaremos antes de abrir; no prometemos nada que no esté confirmado.", "It's a small pilot. Length, places and support will be announced before it opens; we won't promise anything that isn't confirmed.")],
  ];
  return (
    <dl className="mb-8 grid gap-3 sm:grid-cols-3">
      {points.map(([t, d]) => (
        <div key={t} className="rounded-2xl border border-line bg-paper p-4">
          <dt className="font-semibold">{t}</dt>
          <dd className="mt-1 text-sm leading-relaxed text-muted">{d}</dd>
        </div>
      ))}
    </dl>
  );
}
