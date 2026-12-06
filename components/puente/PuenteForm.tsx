"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { track } from "@/lib/puente/track";
import { btnPrimary, inputCls, useTx } from "./bits";

type T = { es: string; en: string };
export type FormField = {
  name: string;
  label: T;
  type?: "text" | "email" | "url" | "tel" | "textarea" | "select";
  required?: boolean;
  options?: { value: string; label: string }[];
  hint?: T;
  placeholder?: string;
  maxLength?: number;
};

/**
 * Small form that posts JSON to /api/forms/<kind>. Every form asks for explicit consent under
 * Ley 1581 de 2012 and links to /privacidad. No file uploads (we don't collect CVs).
 */
export function PuenteForm({ kind, fields, purpose, submit, success, hidden, trackEvent }: { kind: string; fields: FormField[]; purpose: T; submit: T; success: T; hidden?: Record<string, string>; trackEvent?: string }) {
  const { tx, locale } = useTx();
  const uid = useId();
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const statusRef = useRef<HTMLDivElement>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data: Record<string, string> = { ...hidden };
    const errs: Record<string, boolean> = {};
    for (const f of fields) {
      const v = String(fd.get(f.name) ?? "").trim();
      if (f.required && !v) errs[f.name] = true;
      if (v && f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) errs[f.name] = true;
      data[f.name] = v;
    }
    if (fd.get("consent") !== "on") errs.consent = true;
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = e.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(errs)[0]}"]`);
      first?.focus();
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch(`/api/forms/${kind}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, consent: true, _honey: fd.get("_honey") ?? "" }) });
      if (!res.ok) throw new Error(String(res.status));
      if (trackEvent) track(trackEvent, { kind });
      setStatus("done");
    } catch {
      setStatus("error");
    }
    setTimeout(() => statusRef.current?.focus(), 0);
  }

  if (status === "done")
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="rounded-2xl border border-verde/40 bg-green-soft p-5 text-ink focus:outline-none">
        <p className="font-semibold">{tx("¡Recibido!", "Received!")}</p>
        <p className="mt-1 text-sm">{success[locale]}</p>
      </div>
    );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {fields.map((f) => {
        const id = `${uid}-${f.name}`;
        const err = errors[f.name];
        const common = { id, name: f.name, required: f.required, maxLength: f.maxLength ?? (f.type === "textarea" ? 1500 : 200), "aria-invalid": err || undefined, "aria-describedby": err ? `${id}-err` : f.hint ? `${id}-hint` : undefined, className: inputCls };
        return (
          <div key={f.name}>
            <label htmlFor={id} className="mb-1 block text-sm font-medium text-ink">
              {f.label[locale]}
              {!f.required && <span className="font-normal text-muted"> ({tx("opcional", "optional")})</span>}
            </label>
            {f.type === "textarea" ? (
              <textarea {...common} rows={4} placeholder={f.placeholder} />
            ) : f.type === "select" ? (
              <select {...common} defaultValue="">
                <option value="" disabled>
                  {tx("Elige una opción", "Choose one")}
                </option>
                {f.options?.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            ) : (
              <input {...common} type={f.type ?? "text"} placeholder={f.placeholder} autoComplete={f.type === "email" ? "email" : f.name === "name" ? "name" : undefined} />
            )}
            {f.hint && !err && (
              <p id={`${id}-hint`} className="mt-1 text-xs text-muted">
                {f.hint[locale]}
              </p>
            )}
            {err && (
              <p id={`${id}-err`} className="mt-1 text-sm font-medium text-clay">
                {f.type === "email" ? tx("Escribe un correo válido.", "Enter a valid email.") : tx("Este campo es obligatorio.", "This field is required.")}
              </p>
            )}
          </div>
        );
      })}

      <div className="hidden" aria-hidden="true">
        <label htmlFor={`${uid}-honey`}>Leave this field empty</label>
        <input id={`${uid}-honey`} name="_honey" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <div className="flex gap-2.5">
          <input id={`${uid}-consent`} name="consent" type="checkbox" aria-invalid={errors.consent || undefined} aria-describedby={errors.consent ? `${uid}-consent-err` : undefined} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--verde)]" />
          <label htmlFor={`${uid}-consent`} className="text-sm leading-relaxed">
            {purpose[locale]}{" "}
            {tx("Autorizo el tratamiento de mis datos según la Ley 1581 de 2012.", "I authorise the processing of my data under Colombia's Ley 1581 de 2012.")}{" "}
            <Link href="/privacidad" target="_blank" className="font-semibold text-verde underline underline-offset-2">
              {tx("Lee la política de datos", "Read the data policy")}
            </Link>
          </label>
        </div>
        {errors.consent && (
          <p id={`${uid}-consent-err`} className="mt-1 text-sm font-medium text-clay">
            {tx("Acepta el aviso de datos para continuar.", "Accept the data notice to continue.")}
          </p>
        )}
      </div>

      {status === "error" && (
        <div ref={statusRef} tabIndex={-1} role="alert" className="rounded-xl border border-clay p-3 text-sm focus:outline-none">
          {tx("No pudimos enviar el formulario. Inténtalo de nuevo en un momento.", "We couldn't send the form. Please try again in a moment.")}
        </div>
      )}
      <button type="submit" disabled={status === "sending"} className={`${btnPrimary} w-full sm:w-auto`}>
        {status === "sending" ? tx("Enviando…", "Sending…") : submit[locale]}
      </button>
    </form>
  );
}
