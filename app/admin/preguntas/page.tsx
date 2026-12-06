import { sqlSafe } from "@/lib/db";
import { getCatalog } from "@/lib/puente/catalog";
import { moderateQuestion } from "../actions";
import { Pill, btn, btnGhost, fmtTs, inputCls } from "../ui";

type Q = { id: number; startup_id: string; name: string | null; email: string; question: string; status: string; answer: string | null; created_at: string };

export default async function AdminQuestions() {
  const [{ startups }, rows] = await Promise.all([getCatalog("internal"), sqlSafe<Q>("select * from questions order by (status = 'pending') desc, created_at desc")]);
  const name = (id: string) => startups.find((s) => s.id === id)?.title ?? id;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-ink">Preguntas</h1>
      <p className="text-sm text-muted">Las preguntas aprobadas se muestran en el perfil de la startup sin el nombre ni el correo de quien pregunta. Puedes responder tú o con un embajador.</p>
      {rows.map((q) => (
        <div key={q.id} className="rounded-xl border border-line bg-paper p-4 text-sm">
          <p className="text-muted">
            {name(q.startup_id)} · {q.name ?? "Anónimo"} ({q.email}) · {fmtTs(q.created_at)}{" "}
            <Pill tone={q.status === "approved" ? "ok" : q.status === "pending" ? "warn" : "muted"}>{q.status}</Pill>
          </p>
          <p className="mt-2 text-ink">{q.question}</p>
          <form action={moderateQuestion} className="mt-3 space-y-2">
            <input type="hidden" name="id" value={q.id} />
            <input type="hidden" name="status" value="approved" />
            <textarea name="answer" defaultValue={q.answer ?? ""} rows={2} placeholder="Respuesta (opcional)" className={inputCls} aria-label="Respuesta" />
            <button className={btn}>Aprobar y publicar</button>
          </form>
          <form action={moderateQuestion} className="mt-2">
            <input type="hidden" name="id" value={q.id} />
            <input type="hidden" name="status" value="rejected" />
            <button className={btnGhost}>Rechazar</button>
          </form>
        </div>
      ))}
      {rows.length === 0 && <p className="text-sm text-muted">Todavía no hay preguntas.</p>}
    </div>
  );
}
