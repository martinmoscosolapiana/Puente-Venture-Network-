"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { CONTACT_EMAIL, FORM_ENDPOINT } from "@/lib/config";
import { useI18n } from "@/lib/i18n";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** "Register interest" for one event: an email address, consent, sent to FormSubmit. */
export function InterestForm({ eventKey, eventName, onClose }: { eventKey: string; eventName: string; onClose: () => void }) {
  const { t, locale } = useI18n();
  const uid = useId();
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState<"email" | "consent" | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => emailRef.current?.focus(), []);
  useEffect(() => {
    if (status === "success" || status === "error") statusRef.current?.focus();
  }, [status]);

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    const email = String(fd.get("email") ?? "").trim();
    if (!EMAIL_RE.test(email)) {
      setError("email");
      emailRef.current?.focus();
      return;
    }
    if (!fd.get("consent")) {
      setError("consent");
      return;
    }
    setError(null);
    setStatus("sending");
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: `Interés en evento · Puente — ${eventName}`,
          _template: "table",
          _honey: String(fd.get("_honey") ?? ""),
          _replyto: email,
          Evento: eventName,
          Email: email,
          Idioma: locale.toUpperCase(),
          Consentimiento: "Sí",
        }),
      });
      const data = (await res.json().catch(() => null)) as { success?: string | boolean } | null;
      if (!res.ok || !(data?.success === true || data?.success === "true")) throw new Error("rejected");
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="rounded-2xl bg-niebla p-4 text-sm focus:outline-none">
        <p className="font-semibold text-verde">{t("site.events.form.success")}</p>
        <button type="button" onClick={onClose} className="mt-2 text-xs font-semibold underline underline-offset-2">
          {t("site.events.form.close")}
        </button>
      </div>
    );
  }

  const id = (n: string) => `${uid}-${eventKey}-${n}`;
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-3 rounded-2xl bg-niebla p-4" aria-label={`${t("site.events.register")}: ${eventName}`}>
      <div>
        <label htmlFor={id("email")} className="block text-sm font-semibold">
          {t("site.events.form.email")}
        </label>
        <input
          ref={emailRef}
          id={id("email")}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          aria-invalid={error === "email"}
          aria-describedby={error === "email" ? id("email-error") : undefined}
          className="mt-1 block w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-base text-ink focus:border-verde focus:outline-none focus:ring-2 focus:ring-verde/30"
        />
        {error === "email" && (
          <p id={id("email-error")} className="mt-1 text-sm font-medium text-clay">
            {t("applyForm.errors.email")}
          </p>
        )}
      </div>
      <div className="hidden" aria-hidden="true">
        <label htmlFor={id("honey")}>Leave this field empty</label>
        <input id={id("honey")} name="_honey" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div>
        <div className="flex gap-2.5">
          <input id={id("consent")} name="consent" type="checkbox" required aria-invalid={error === "consent"} aria-describedby={error === "consent" ? id("consent-error") : undefined} className="mt-0.5 h-5 w-5 shrink-0 accent-verde" />
          <label htmlFor={id("consent")} className="text-xs">
            {t("site.events.form.consent")}{" "}
            <Link href="/privacidad" target="_blank" className="font-semibold text-verde underline underline-offset-2">
              {t("applyForm.consentLink")}
            </Link>
          </label>
        </div>
        {error === "consent" && (
          <p id={id("consent-error")} className="mt-1 text-sm font-medium text-clay">
            {t("applyForm.errors.consent")}
          </p>
        )}
      </div>
      {status === "error" && (
        <div ref={statusRef} tabIndex={-1} role="alert" className="rounded-xl border border-clay bg-clay-soft p-3 text-xs focus:outline-none">
          {t("site.events.form.error")}{" "}
          <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(eventName)}`} className="font-semibold underline underline-offset-2">
            {CONTACT_EMAIL}
          </a>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex items-center justify-center rounded-full bg-verde px-5 py-2.5 text-sm font-semibold text-on-verde transition hover:bg-sol hover:text-on-sol disabled:cursor-wait disabled:opacity-80"
        >
          {status === "sending" ? t("site.events.form.sending") : t("site.events.form.submit")}
        </button>
        <button type="button" onClick={onClose} className="text-sm text-muted underline-offset-2 hover:text-ink hover:underline">
          {t("site.events.form.cancel")}
        </button>
      </div>
    </form>
  );
}
