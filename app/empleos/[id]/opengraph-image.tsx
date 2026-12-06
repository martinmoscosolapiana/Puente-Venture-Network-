import { getJob } from "@/lib/puente/catalog";
import { formatDate, formatSalary, isFormal } from "@/lib/puente/model";
import { OG_SIZE, ogCard } from "@/lib/puente/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Empleo verificado por Puente";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const found = await getJob((await params).id, "public");
  if (!found) return ogCard({ kicker: "Puente · Empleos", title: "Empleos en startups de Colombia", lines: ["Con salario y verificados"], footer: "" });
  const { job, startup } = found;
  return ogCard({
    kicker: `Puente · ${startup.title}`,
    title: job.title,
    lines: [formatSalary(job) ?? "Salario no publicado", isFormal(job) ? "Empleo formal" : ""],
    footer: job.verified_at ? `Verificado por Puente · ${formatDate(job.verified_at)}` : "",
  });
}
