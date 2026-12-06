import { getStartup } from "@/lib/puente/catalog";
import { LABELS, formatDate } from "@/lib/puente/model";
import { CITIES } from "@/lib/radar/data";
import { OG_SIZE, ogCard } from "@/lib/puente/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Startup verificada por Puente";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const found = await getStartup((await params).id, "public");
  if (!found) return ogCard({ kicker: "Puente · Startups", title: "Startups de Colombia que están contratando", lines: [], footer: "" });
  const { startup: s } = found;
  return ogCard({
    kicker: "Puente · Startups de Colombia",
    title: s.title,
    lines: [
      [s.sector, CITIES[s.city]?.name, s.funding_stage && LABELS.stage[s.funding_stage].es].filter(Boolean).join(" · "),
      s.open_jobs ? (s.open_jobs === 1 ? "Contratando ahora · 1 empleo" : `Contratando ahora · ${s.open_jobs} empleos`) : "",
    ],
    footer: s.verified_by_puente_date ? `Verificado por Puente · ${formatDate(s.verified_by_puente_date)}` : "",
  });
}
