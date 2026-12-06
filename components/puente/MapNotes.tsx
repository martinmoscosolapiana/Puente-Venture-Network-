"use client";

import { useTx } from "./bits";

/** Who gets on the map, and where to read more about the ecosystem. */
export function MapNotes() {
  const { tx } = useTx();
  return (
    <div className="mt-8 grid gap-4 text-sm leading-relaxed text-muted sm:grid-cols-2">
      <p>
        <strong className="text-ink">{tx("Quién aparece aquí. ", "Who's listed. ")}</strong>
        {tx(
          "Solo startups con financiación o respaldadas por una aceleradora, revisadas a mano. Cada perfil muestra la fecha en que lo revisamos y sus fuentes.",
          "Only startups with funding or backed by an accelerator, reviewed by hand. Each profile shows the date we checked it and its sources.",
        )}
      </p>
      <p>
        <strong className="text-ink">{tx("Fuentes. ", "Sources. ")}</strong>
        {tx(
          "Los datos de cada startup vienen de prensa y de su propio sitio. Para una mirada general del ecosistema recomendamos el Colombia Tech Report (KPMG y ANDI) y los informes de Ruta N.",
          "Each startup's data comes from the press and its own site. For a broader view of the ecosystem we recommend the Colombia Tech Report (KPMG and ANDI) and Ruta N's reports.",
        )}
      </p>
    </div>
  );
}
