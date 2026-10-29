"use client";

import Link from "next/link";
import { useState } from "react";
import { FORMS, validate, warnings, type FieldDef, type FormValues, type FounderInput } from "@/lib/forms";
import { useI18n } from "@/lib/i18n";
import { CHARACTER_WORD_LIMIT, countWords } from "@/lib/vetting";
import { STARTUP_OPTIONAL_PUBLIC, type MemberType } from "@/types";

const input = "mt-1 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm";
const emptyFounder = (): FounderInput => ({ name: "", role: "", linkedin: "", fullTime: true, diaspora: false });

type Result = { stored: boolean } | null;

export function ApplicationForm({ type, onDone }: { type: MemberType; onDone: (r: { stored: boolean }) => void }) {
  const { t, locale } = useI18n();
  const [values, setValues] = useState<FormValues>({
    founders: [emptyFounder()],
    publicFields: [...STARTUP_OPTIONAL_PUBLIC],
  });
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(false);
  const warn = warnings(type, values);

  const set = (name: string, v: FormValues[string]) => setValues((s) => ({ ...s, [name]: v }));
  const str = (name: string) => (typeof values[name] === "string" ? (values[name] as string) : "");
  const arr = (name: string) => (Array.isArray(values[name]) ? (values[name] as string[]) : []);
  const label = (name: string) => t(`form.fields.${name}`);
  const err = (name: string) =>
    errors[name] ? <p className="mt-1 text-xs text-clay">{t(`form.errors.${errors[name]}`)}</p> : warn[name] ? <p className="mt-1 text-xs text-ochre">{t(`form.warnings.${warn[name]}`)}</p> : null;
  const optLabel = (f: FieldDef, o: string) => (f.optionsKey ? t(`${f.optionsKey}.${o}`) : o);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate(type, values);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.querySelector(`[data-field="${Object.keys(errs)[0]}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    setSubmitting(true);
    setServerError(false);
    const body = new FormData();
    body.set("type", type);
    body.set("payload", JSON.stringify({ ...values, locale }));
    if (file) body.set("legalUpload", file);
    try {
      const res = await fetch("/api/applications", { method: "POST", body });
      const json = await res.json();
      if (res.status === 422) setErrors(json.errors ?? {});
      else if (res.ok) onDone({ stored: !!(json as Result)?.stored });
      else setServerError(true);
    } catch {
      setServerError(true);
    } finally {
      setSubmitting(false);
    }
  }

  function renderField(f: FieldDef) {
    if (f.showIf && values[f.showIf.field] !== f.showIf.equals) return null;
    const req = f.required ? <span className="text-clay"> *</span> : null;
    const wrap = (children: React.ReactNode, full = false) => (
      <div key={f.name} data-field={f.name} className={full ? "sm:col-span-2" : ""}>
        {children}
        {err(f.name)}
      </div>
    );

    switch (f.kind) {
      case "select":
        return wrap(
          <label className="block text-sm">
            <span className="font-medium">{label(f.name)}{req}</span>
            <select className={input} value={str(f.name)} onChange={(e) => set(f.name, e.target.value)}>
              <option value="">{t("form.choose")}</option>
              {f.options!.map((o) => (
                <option key={o} value={o}>{optLabel(f, o)}</option>
              ))}
            </select>
          </label>,
        );
      case "multi":
        return wrap(
          <fieldset className="text-sm">
            <legend className="font-medium">{label(f.name)}{req}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {f.options!.map((o) => {
                const on = arr(f.name).includes(o);
                return (
                  <label key={o} className={`cursor-pointer rounded-full border px-3 py-1 text-xs transition-colors ${on ? "border-green bg-green-soft text-green" : "border-line"}`}>
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={on}
                      onChange={() => set(f.name, on ? arr(f.name).filter((x) => x !== o) : [...arr(f.name), o])}
                    />
                    {optLabel(f, o)}
                  </label>
                );
              })}
            </div>
          </fieldset>,
          true,
        );
      case "yesno":
        return wrap(
          <fieldset className="text-sm">
            <legend className="font-medium">{label(f.name)}{req}</legend>
            <div className="mt-2 flex gap-4">
              {(["yes", "no"] as const).map((o) => (
                <label key={o} className="flex items-center gap-1.5">
                  <input type="radio" name={`${type}-${f.name}`} checked={str(f.name) === o} onChange={() => set(f.name, o)} className="accent-[var(--green)]" />
                  {t(`common.${o}`)}
                </label>
              ))}
            </div>
          </fieldset>,
        );
      case "textarea":
        return wrap(
          <label className="block text-sm">
            <span className="font-medium">{label(f.name)}{req}</span>
            <textarea rows={3} className={input} value={str(f.name)} onChange={(e) => set(f.name, e.target.value)} />
          </label>,
          true,
        );
      case "character": {
        const words = countWords(str(f.name));
        return wrap(
          <label className="block text-sm">
            <span className="font-medium">{t(`form.questions.${type}.${f.name}`)}{req}</span>
            <textarea rows={4} className={input} value={str(f.name)} onChange={(e) => set(f.name, e.target.value)} />
            <span className={`mt-1 block text-right text-xs ${words > CHARACTER_WORD_LIMIT ? "text-clay" : "text-muted"}`}>
              {t("form.words", { n: words, max: CHARACTER_WORD_LIMIT })}
            </span>
          </label>,
          true,
        );
      }
      case "file":
        return wrap(
          <label className="block text-sm">
            <span className="font-medium">{label(f.name)}</span>
            <input type="file" accept="application/pdf,image/png,image/jpeg" className={`${input} file:mr-3 file:rounded-full file:border-0 file:bg-green-soft file:px-3 file:py-1 file:text-green`} onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            <span className="mt-1 block text-xs text-muted">{t("form.uploadHint")}</span>
          </label>,
          true,
        );
      case "founders": {
        const list = (values.founders as FounderInput[]) ?? [];
        const update = (i: number, patch: Partial<FounderInput>) => set("founders", list.map((x, j) => (j === i ? { ...x, ...patch } : x)));
        return wrap(
          <fieldset className="text-sm">
            <legend className="font-medium">{label("founders")}{req}</legend>
            <div className="mt-2 space-y-3">
              {list.map((fd, i) => (
                <div key={i} className="grid gap-2 rounded-xl border border-line p-3 sm:grid-cols-3">
                  <input className={input} placeholder={t("form.founderName")} value={fd.name} onChange={(e) => update(i, { name: e.target.value })} />
                  <input className={input} placeholder={t("form.founderRole")} value={fd.role} onChange={(e) => update(i, { role: e.target.value })} />
                  <input className={input} placeholder="linkedin.com/in/…" value={fd.linkedin} onChange={(e) => update(i, { linkedin: e.target.value })} />
                  <label className="flex items-center gap-2 text-xs">
                    <input type="checkbox" checked={fd.fullTime} onChange={(e) => update(i, { fullTime: e.target.checked })} className="accent-[var(--green)]" />
                    {t("form.fullTime")}
                  </label>
                  <label className="flex items-center gap-2 text-xs">
                    <input type="checkbox" checked={fd.diaspora} onChange={(e) => update(i, { diaspora: e.target.checked })} className="accent-[var(--green)]" />
                    {t("form.founderDiaspora")}
                  </label>
                  {list.length > 1 && (
                    <button type="button" onClick={() => set("founders", list.filter((_, j) => j !== i))} className="text-left text-xs text-muted underline">
                      {t("form.remove")}
                    </button>
                  )}
                </div>
              ))}
              {list.length < 6 && (
                <button type="button" onClick={() => set("founders", [...list, emptyFounder()])} className="rounded-full border border-line px-3 py-1 text-xs">
                  + {t("form.addFounder")}
                </button>
              )}
            </div>
          </fieldset>,
          true,
        );
      }
      default:
        return wrap(
          <label className="block text-sm">
            <span className="font-medium">{label(f.name)}{req}</span>
            <input
              type={f.kind === "number" ? "number" : f.kind}
              inputMode={f.kind === "number" ? "numeric" : undefined}
              min={f.kind === "number" ? 0 : undefined}
              className={input}
              placeholder={f.placeholder}
              value={str(f.name)}
              onChange={(e) => set(f.name, e.target.value)}
            />
          </label>,
        );
    }
  }

  const checkbox = (name: string, text: React.ReactNode) => (
    <div data-field={name}>
      <label className="flex items-start gap-2.5 text-sm">
        <input type="checkbox" checked={values[name] === "yes"} onChange={(e) => set(name, e.target.checked ? "yes" : "no")} className="mt-0.5 h-4 w-4 accent-[var(--green)]" />
        <span>{text}</span>
      </label>
      {err(name)}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-8">
      {FORMS[type].map((section) => (
        <fieldset key={section.key}>
          <legend className="font-serif text-lg font-semibold">{t(`form.sections.${section.key}`)}</legend>
          {section.key === "character" && <p className="mt-1 text-xs text-muted">{t("form.characterHelp", { max: CHARACTER_WORD_LIMIT })}</p>}
          <div className="mt-3 grid gap-4 sm:grid-cols-2">{section.fields.map(renderField)}</div>
        </fieldset>
      ))}

      <fieldset className="space-y-3 rounded-xl border border-line bg-paper p-4">
        <legend className="px-1 font-serif text-lg font-semibold">{t("form.sections.consent")}</legend>
        {checkbox(
          "consentPolicy",
          <>
            {t("form.consentPolicy")}{" "}
            <Link href="/privacidad" target="_blank" className="underline underline-offset-2">{t("form.policyLink")}</Link>
          </>,
        )}
        {type === "startup" && (
          <div className="text-sm">
            <p className="font-medium">{t("form.publicFieldsTitle")}</p>
            <p className="text-xs text-muted">{t("form.publicFieldsHelp")}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {STARTUP_OPTIONAL_PUBLIC.map((k) => {
                const on = arr("publicFields").includes(k);
                return (
                  <label key={k} className={`cursor-pointer rounded-full border px-3 py-1 text-xs ${on ? "border-green bg-green-soft text-green" : "border-line"}`}>
                    <input type="checkbox" className="sr-only" checked={on} onChange={() => set("publicFields", on ? arr("publicFields").filter((x) => x !== k) : [...arr("publicFields"), k])} />
                    {t(`form.publicField.${k}`)}
                  </label>
                );
              })}
            </div>
          </div>
        )}
        {checkbox("consentPublic", t(`form.consentPublic.${type}`))}
      </fieldset>

      {serverError && <p className="text-sm text-clay">{t("form.serverError")}</p>}
      <button type="submit" disabled={submitting} className="w-full rounded-full bg-green py-3 font-medium text-paper transition-opacity hover:opacity-90 disabled:opacity-50">
        {submitting ? t("form.sending") : t("apply.submit")}
      </button>
    </form>
  );
}
