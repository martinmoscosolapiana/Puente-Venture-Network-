import { sqlSafe } from "@/lib/db";
import { getCatalog } from "@/lib/puente/catalog";
import { SITE_URL } from "@/lib/config";
import { setAmbassadorStatus } from "../actions";
import { Pill, btn, btnGhost, fmtTs } from "../ui";

type Amb = { id: number; startup_id: string; name: string; role: string | null; linkedin: string | null; email: string; ref_code: string; status: string; created_at: string };

export default async function AdminAmbassadors() {
  const [{ startups }, rows, clicks] = await Promise.all([
    getCatalog("internal"),
    sqlSafe<Amb>("select * from ambassadors order by (status = 'pending') desc, created_at desc"),
    sqlSafe<{ ref_code: string; kind: string; n: number }>("select ref_code, kind, count(*)::int n from referral_clicks group by 1, 2"),
  ]);
  const name = (id: string) => startups.find((s) => s.id === id)?.title ?? id;
  const count = (code: string, kind: string) => clicks.find((c) => c.ref_code === code && c.kind === kind)?.n ?? 0;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-ink">Embajadores</h1>
      <p className="text-sm text-muted">Revisa que la persona trabaje de verdad en la startup (por ejemplo, su LinkedIn) antes de aprobar. Solo los aprobados aparecen en el perfil y pueden usar su enlace.</p>
      <div className="space-y-3">
        {rows.map((a) => (
          <div key={a.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-line bg-paper p-4 text-sm">
            <div>
              <p className="font-medium text-ink">
                {a.name} · {a.role ?? "Sin rol"} en {name(a.startup_id)}{" "}
                <Pill tone={a.status === "approved" ? "ok" : a.status === "pending" ? "warn" : "muted"}>{a.status}</Pill>
              </p>
              <p className="text-muted">
                {a.email}
                {a.linkedin && (
                  <>
                    {" · "}
                    <a href={a.linkedin} target="_blank" rel="noreferrer" className="underline">
                      LinkedIn
                    </a>
                  </>
                )}{" "}
                · {fmtTs(a.created_at)}
              </p>
              {a.status === "approved" && (
                <p className="mt-1 text-xs text-muted">
                  Enlace: <code>{`${SITE_URL}/empleos?ref=${a.ref_code}`}</code> · {count(a.ref_code, "visit")} visitas · {count(a.ref_code, "apply")} clics en Aplicar
                </p>
              )}
            </div>
            <div className="flex gap-2">
              {a.status !== "approved" && (
                <form action={setAmbassadorStatus}>
                  <input type="hidden" name="id" value={a.id} />
                  <input type="hidden" name="status" value="approved" />
                  <button className={btn}>Aprobar</button>
                </form>
              )}
              {a.status !== "rejected" && (
                <form action={setAmbassadorStatus}>
                  <input type="hidden" name="id" value={a.id} />
                  <input type="hidden" name="status" value="rejected" />
                  <button className={btnGhost}>Rechazar</button>
                </form>
              )}
            </div>
          </div>
        ))}
        {rows.length === 0 && <p className="text-sm text-muted">Todavía no hay solicitudes.</p>}
      </div>
    </div>
  );
}
