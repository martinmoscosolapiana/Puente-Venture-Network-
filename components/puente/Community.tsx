"use client";

import Link from "next/link";
import { useState } from "react";
import { formatDate } from "@/lib/puente/model";
import { btnGhost, useTx } from "./bits";
import { PuenteForm } from "./PuenteForm";

type Q = { id: number; question: string; answer: string | null; created_at: string };

/** Embajadores count, approved Q&A and the moderated "Hacer una pregunta" form on a startup profile. */
export function ProfileCommunity({ startupId, startupTitle, ambassadors, questions }: { startupId: string; startupTitle: string; ambassadors: number; questions: Q[] }) {
  const { tx, locale } = useTx();
  const [asking, setAsking] = useState(false);
  return (
    <section aria-labelledby="community-h" className="mt-10 rounded-2xl border border-line bg-paper p-4 sm:p-5">
      <h2 id="community-h" className="font-display text-xl font-semibold">{tx("Pregúntale a quien trabaja aquí", "Ask someone who works here")}</h2>
      <p className="mt-1 text-sm text-muted">
        {ambassadors > 0
          ? ambassadors === 1
            ? tx(`1 embajador trabaja en ${startupTitle} y responde preguntas.`, `1 ambassador works at ${startupTitle} and answers questions.`)
            : tx(`${ambassadors} embajadores trabajan en ${startupTitle} y responden preguntas.`, `${ambassadors} ambassadors work at ${startupTitle} and answer questions.`)
          : tx("Todavía no hay embajadores aquí. Puedes dejar tu pregunta y buscamos quién te responda.", "No ambassadors here yet. Leave your question and we'll find someone to answer.")}{" "}
        <Link href="/embajadores" className="underline underline-offset-2">
          {tx("¿Trabajas aquí? Hazte embajador", "Work here? Become an ambassador")}
        </Link>
      </p>

      {questions.length > 0 && (
        <ul className="mt-4 divide-y divide-line">
          {questions.map((q) => (
            <li key={q.id} className="py-3">
              <p className="font-medium text-ink">{q.question}</p>
              {q.answer ? <p className="mt-1 text-sm leading-relaxed text-ink/85">{q.answer}</p> : <p className="mt-1 text-sm text-muted">{tx("Pendiente de respuesta.", "Waiting for an answer.")}</p>}
              <p className="mt-1 text-xs text-muted">{formatDate(q.created_at.slice(0, 10), locale)}</p>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4">
        {asking ? (
          <PuenteForm
            kind="pregunta"
            hidden={{ startup_id: startupId }}
            fields={[
              { name: "question", type: "textarea", required: true, label: { es: "Tu pregunta", en: "Your question" }, hint: { es: "Se publica sin tu nombre ni tu correo, después de revisarla.", en: "Published without your name or email, after review." } },
              { name: "name", label: { es: "Tu nombre", en: "Your name" } },
              { name: "email", type: "email", required: true, label: { es: "Tu correo (para avisarte cuando haya respuesta)", en: "Your email (so we can tell you when it's answered)" } },
            ]}
            purpose={{ es: "Acepto que Puente use mi correo solo para avisarme de la respuesta.", en: "I agree that Puente may use my email only to tell me about the answer." }}
            submit={{ es: "Enviar pregunta", en: "Send question" }}
            success={{ es: "Revisamos cada pregunta antes de publicarla. Te escribimos cuando tenga respuesta.", en: "We review every question before publishing it. We'll email you when it's answered." }}
          />
        ) : (
          <button type="button" onClick={() => setAsking(true)} className={btnGhost}>
            {tx("Hacer una pregunta", "Ask a question")}
          </button>
        )}
      </div>
    </section>
  );
}
