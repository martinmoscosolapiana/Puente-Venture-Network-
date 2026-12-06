import { sqlSafe } from "@/lib/db";
import { setFellowStatus } from "../actions";
import { Pill, btnGhost, fmtTs } from "../ui";

type App = { id: number; kind: string; data: Record<string, unknown>; status: string; created_at: string };

export default async function AdminFellows() {
  const rows = await sqlSafe<App>("select * from fellows_applications order by created_at desc");
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-ink">Fellows · Piloto 2027</h1>
      {(["startup", "fellow"] as const).map((kind) => {
        const list = rows.filter((r) => r.kind === kind);
        return (
          <section key={kind} className="space-y-3">
            <h2 className="font-semibold text-ink">
              {kind === "startup" ? "Startups interesadas" : "Aspirantes a fellow"} ({list.length})
            </h2>
            {list.map((r) => (
              <div key={r.id} className="rounded-xl border border-line bg-paper p-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-muted">
                    {fmtTs(r.created_at)} <Pill tone={r.status === "new" ? "warn" : "muted"}>{r.status}</Pill>
                  </p>
                  <div className="flex gap-2">
                    {["contacted", "shortlisted", "declined"].map((st) => (
                      <form key={st} action={setFellowStatus}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="status" value={st} />
                        <button className={btnGhost}>{st}</button>
                      </form>
                    ))}
                  </div>
                </div>
                <dl className="mt-2 grid gap-x-4 gap-y-1 sm:grid-cols-[12rem_1fr]">
                  {Object.entries(r.data).map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="text-muted">{k}</dt>
                      <dd className="text-ink">{String(v)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
            {list.length === 0 && <p className="text-sm text-muted">Sin solicitudes todavía.</p>}
          </section>
        );
      })}
    </div>
  );
}
