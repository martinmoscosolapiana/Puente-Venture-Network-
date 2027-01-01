"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { CONTACT_EMAIL, FORM_ENDPOINT, MENTOR_APPLY_URL, STARTUP_APPLY_URL } from "@/lib/config";
import { useI18n } from "@/lib/i18n";

export const ROLES = ["founder", "mentor", "investor", "diaspora"] as const;
export type Role = (typeof ROLES)[number];

/** Maps the legacy `?type=` values (and the new role names) to a role. */
export function roleFromParam(param: string | null): Role {
  switch (param) {
    case "investor":
      return "investor";
    case "mentor":
      return "mentor";
    case "diaspora":
    case "abroad":
      return "diaspora";
    case "startup":
    case "founder":
    case "incubator": // accelerators/incubators now apply alongside founders
    default:
      return "founder";
  }
}

const SECTORS = ["fintech", "ai", "health", "education", "logistics", "agro", "consumer", "other"] as const;
const STAGES = ["idea", "bootstrapped", "preseed", "seed", "seriesA"] as const;

type Status = "idle" | "sending" | "success" | "error";
type Errors = Partial<Record<"fullName" | "email" | "location" | "consent" | "linkedin" | "website", string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isUrl = (v: string) => {
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
};

const inputCls =
  "mt-1.5 block w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-base text-ink placeholder:text-muted/80 focus:border-verde focus:outline-none focus:ring-2 focus:ring-verde/30 aria-[invalid=true]:border-clay";

function Field({
  id,
  label,
  required,
  hint,
  error,
  optionalLabel,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  optionalLabel: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold">
        {label}
        {required ? (
          <span className="text-clay" aria-hidden>
            {" "}*
          </span>
        ) : (
          <span className="font-normal text-muted"> ({optionalLabel})</span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm font-medium text-clay">
          {error}
        </p>
      )}
    </div>
  );
}

export function PuenteApplyForm({ initialRole }: { initialRole: Role }) {
  const { t, locale } = useI18n();
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const [role, setRole] = useState<Role>(initialRole);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => setRole(initialRole), [initialRole]);
  useEffect(() => {
    if (status === "success" || status === "error") statusRef.current?.focus();
  }, [status]);

  const founder = role === "founder";
  const roleName = (r: Role) => t(`applyForm.roles.${r}`);

  function validate(fd: FormData): Errors {
    const e: Errors = {};
    const get = (k: string) => String(fd.get(k) ?? "").trim();
    if (!get("fullName")) e.fullName = t("applyForm.errors.fullName");
    if (!EMAIL_RE.test(get("email"))) e.email = t("applyForm.errors.email");
    if (!get("location")) e.location = t("applyForm.errors.location");
    if (get("linkedin") && !isUrl(get("linkedin"))) e.linkedin = t("applyForm.errors.url");
    if (founder && get("website") && !isUrl(get("website"))) e.website = t("applyForm.errors.url");
    if (!fd.get("consent")) e.consent = t("applyForm.errors.consent");
    return e;
  }

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const form = ev.currentTarget;
    const fd = new FormData(form);
    const errs = validate(fd);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    const get = (k: string) => String(fd.get(k) ?? "").trim();
    // Labels in Spanish so the email table reads the same whatever language the applicant used.
    const ES_ROLE: Record<Role, string> = { founder: "Fundador", mentor: "Mentor", investor: "Inversionista", diaspora: "Colombiano en el exterior" };
    const payload: Record<string, string> = {
      _subject: `Nueva aplicación · Puente — ${ES_ROLE[role]}`,
      _template: "table",
      _honey: get("_honey"),
      _replyto: get("email"),
      Rol: ES_ROLE[role],
      "Nombre completo": get("fullName"),
      Email: get("email"),
      LinkedIn: get("linkedin"),
      "Ciudad y país": get("location"),
    };
    if (founder) {
      Object.assign(payload, {
        Startup: get("startupName"),
        "Sitio web": get("website"),
        Sector: get("sector") ? t(`applyForm.sectors.${get("sector")}`) : "",
        Etapa: get("stage") ? t(`applyForm.stages.${get("stage")}`) : "",
        "¿Qué necesita de Puente?": get("need"),
      });
    } else {
      Object.assign(payload, {
        "Cargo y empresa": get("roleCompany"),
        "Áreas en las que puede ayudar": get("areas"),
        "¿Cómo le gustaría aportar?": get("contribute"),
      });
    }
    Object.assign(payload, { Consentimiento: "Sí", Idioma: locale.toUpperCase() });

    setStatus("sending");
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => null)) as { success?: string | boolean } | null;
      const ok = res.ok && (data?.success === true || data?.success === "true");
      if (!ok) throw new Error("FormSubmit rejected the submission");
      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="py-8 text-center focus:outline-none">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-verde text-on-verde">
          <svg viewBox="0 0 16 16" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M3.5 8.5l3 3 6-7" />
          </svg>
        </div>
        <h2 className="mt-4 text-2xl font-bold">{t("applyForm.successTitle")}</h2>
        <p className="mt-2 text-muted">{t("applyForm.success")}</p>
        <button type="button" onClick={() => setStatus("idle")} className="mt-6 text-sm font-semibold text-verde underline underline-offset-2">
          {t("applyForm.again")}
        </button>
      </div>
    );
  }

  const mailSubject = encodeURIComponent(`Aplicación · Puente — ${roleName(role)}`);
  const describe = (name: keyof Errors, hint = false) =>
    [errors[name] ? `${id(name)}-error` : null, hint && !errors[name] ? `${id(name)}-hint` : null].filter(Boolean).join(" ") || undefined;

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-8" aria-busy={status === "sending"}>
      {/* Role */}
      <fieldset>
        <legend className="text-sm font-semibold">
          {t("applyForm.roleLegend")}
          <span className="text-clay" aria-hidden>
            {" "}*
          </span>
        </legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {ROLES.map((r) => (
            <label
              key={r}
              className={`flex cursor-pointer gap-3 rounded-2xl border p-3.5 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-verde ${role === r ? "border-verde bg-niebla" : "border-line bg-paper hover:border-verde"}`}
            >
              <input type="radio" name="role" value={r} checked={role === r} onChange={() => setRole(r)} className="mt-1 h-4 w-4 accent-verde" />
              <span>
                <span className="block font-semibold">{roleName(r)}</span>
                <span className="block text-sm text-muted">{t(`applyForm.roleHints.${r}`)}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {role === "founder" || role === "mentor" ? (
        <div className="rounded-2xl border border-verde bg-niebla p-5 md:p-6">
          <p className="font-display text-lg font-bold">{t(`applyForm.app.${role}.title`)}</p>
          <p className="mt-2 text-muted">{t(`applyForm.app.${role}.body`)}</p>
          <p className="mt-2 text-sm font-semibold">{t(`applyForm.app.${role}.note`)}</p>
          <a
            href={role === "mentor" ? MENTOR_APPLY_URL : STARTUP_APPLY_URL}
            className="mt-5 inline-flex min-h-12 items-center justify-center rounded-full bg-verde px-7 py-3 font-semibold text-on-verde shadow-sm transition hover:bg-verde-hover"
          >
            {t("applyForm.app.cta")} →
          </a>
        </div>
      ) : (
      <>
      {/* Common */}
      <fieldset className="space-y-4">
        <legend className="font-display text-lg font-bold">{t("applyForm.common")}</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id={id("fullName")} label={t("applyForm.fullName")} required error={errors.fullName} optionalLabel={t("applyForm.optional")}>
            <input id={id("fullName")} name="fullName" type="text" autoComplete="name" required aria-required="true" aria-invalid={!!errors.fullName} aria-describedby={describe("fullName")} className={inputCls} />
          </Field>
          <Field id={id("email")} label={t("applyForm.email")} required error={errors.email} optionalLabel={t("applyForm.optional")}>
            <input id={id("email")} name="email" type="email" inputMode="email" autoComplete="email" required aria-required="true" aria-invalid={!!errors.email} aria-describedby={describe("email")} className={inputCls} />
          </Field>
          <Field id={id("linkedin")} label={t("applyForm.linkedin")} error={errors.linkedin} optionalLabel={t("applyForm.optional")}>
            <input id={id("linkedin")} name="linkedin" type="url" inputMode="url" autoComplete="url" placeholder="https://www.linkedin.com/in/…" aria-invalid={!!errors.linkedin} aria-describedby={describe("linkedin")} className={inputCls} />
          </Field>
          <Field id={id("location")} label={t("applyForm.location")} required error={errors.location} optionalLabel={t("applyForm.optional")}>
            <input id={id("location")} name="location" type="text" autoComplete="address-level2" required aria-required="true" placeholder={t("applyForm.locationPlaceholder")} aria-invalid={!!errors.location} aria-describedby={describe("location")} className={inputCls} />
          </Field>
        </div>
      </fieldset>

      {founder ? (
        <fieldset key="founder" className="space-y-4">
          <legend className="font-display text-lg font-bold">{t("applyForm.founderSection")}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id={id("startupName")} label={t("applyForm.startupName")} optionalLabel={t("applyForm.optional")}>
              <input id={id("startupName")} name="startupName" type="text" autoComplete="organization" className={inputCls} />
            </Field>
            <Field id={id("website")} label={t("applyForm.website")} error={errors.website} optionalLabel={t("applyForm.optional")}>
              <input id={id("website")} name="website" type="url" inputMode="url" placeholder="https://" aria-invalid={!!errors.website} aria-describedby={describe("website")} className={inputCls} />
            </Field>
            <Field id={id("sector")} label={t("applyForm.sector")} optionalLabel={t("applyForm.optional")}>
              <select id={id("sector")} name="sector" defaultValue="" className={inputCls}>
                <option value="">{t("applyForm.choose")}</option>
                {SECTORS.map((s) => (
                  <option key={s} value={s}>
                    {t(`applyForm.sectors.${s}`)}
                  </option>
                ))}
              </select>
            </Field>
            <Field id={id("stage")} label={t("applyForm.stage")} optionalLabel={t("applyForm.optional")}>
              <select id={id("stage")} name="stage" defaultValue="" className={inputCls}>
                <option value="">{t("applyForm.choose")}</option>
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {t(`applyForm.stages.${s}`)}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field id={id("need")} label={t("applyForm.need")} hint={t("applyForm.needHint")} optionalLabel={t("applyForm.optional")}>
            <textarea id={id("need")} name="need" rows={4} aria-describedby={`${id("need")}-hint`} className={inputCls} />
          </Field>
        </fieldset>
      ) : (
        <fieldset key="support" className="space-y-4">
          <legend className="font-display text-lg font-bold">{t("applyForm.supportSection")}</legend>
          <Field id={id("roleCompany")} label={t("applyForm.roleCompany")} optionalLabel={t("applyForm.optional")}>
            <input id={id("roleCompany")} name="roleCompany" type="text" autoComplete="organization-title" placeholder={t("applyForm.roleCompanyPlaceholder")} className={inputCls} />
          </Field>
          <Field id={id("areas")} label={t("applyForm.areas")} hint={t("applyForm.areasHint")} optionalLabel={t("applyForm.optional")}>
            <input id={id("areas")} name="areas" type="text" aria-describedby={`${id("areas")}-hint`} className={inputCls} />
          </Field>
          <Field id={id("contribute")} label={t("applyForm.contribute")} optionalLabel={t("applyForm.optional")}>
            <textarea id={id("contribute")} name="contribute" rows={4} className={inputCls} />
          </Field>
        </fieldset>
      )}

      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={id("_honey")}>Leave this field empty</label>
        <input id={id("_honey")} name="_honey" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {/* Consent */}
      <div>
        <div className="flex gap-3">
          <input
            id={id("consent")}
            name="consent"
            type="checkbox"
            required
            aria-required="true"
            aria-invalid={!!errors.consent}
            aria-describedby={errors.consent ? `${id("consent")}-error` : undefined}
            className="mt-1 h-5 w-5 shrink-0 accent-verde"
          />
          <label htmlFor={id("consent")} className="text-sm">
            {t("applyForm.consentBefore")}
            <span className="text-clay" aria-hidden>
              {" "}*
            </span>{" "}
            <Link href="/privacidad" target="_blank" className="font-semibold text-verde underline underline-offset-2">
              {t("applyForm.consentLink")}
            </Link>
          </label>
        </div>
        {errors.consent && (
          <p id={`${id("consent")}-error`} className="mt-1 pl-8 text-sm font-medium text-clay">
            {errors.consent}
          </p>
        )}
      </div>

      {Object.keys(errors).length > 0 && (
        <p role="alert" className="text-sm font-medium text-clay">
          {t("applyForm.fixErrors")}
        </p>
      )}

      {status === "error" && (
        <div ref={statusRef} tabIndex={-1} role="alert" className="rounded-2xl border border-clay bg-clay-soft p-4 text-sm focus:outline-none">
          <p className="font-bold">{t("applyForm.errorTitle")}</p>
          <p className="mt-1">
            {t("applyForm.error")}{" "}
            <a href={`mailto:${CONTACT_EMAIL}?subject=${mailSubject}`} className="font-semibold underline underline-offset-2">
              {t("applyForm.errorMailto")}
            </a>
            .
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-verde px-7 py-3 font-semibold text-on-verde shadow-sm transition hover:bg-verde-hover disabled:cursor-wait disabled:opacity-80"
        >
          {status === "sending" && (
            <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
              <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          )}
          {status === "sending" ? t("applyForm.sending") : t("applyForm.submit")}
        </button>
        <p className="text-xs text-muted">
          <span className="text-clay" aria-hidden>
            *
          </span>{" "}
          {t("applyForm.required")}
        </p>
      </div>
      <p className="sr-only" aria-live="polite">
        {status === "sending" ? t("applyForm.sending") : ""}
      </p>
      </>
      )}
    </form>
  );
}
