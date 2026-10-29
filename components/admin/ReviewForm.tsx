"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { CHARACTER_QUESTIONS } from "@/lib/forms";
import type { QueueRow } from "@/lib/server/admin";
import { decide, OPTIONAL_MUST_PASS, reverifyBy, RULES, SCORE_MAX } from "@/lib/vetting";
import type { ApplicationStatus, Vetting } from "@/types";
import { STATUS_STYLE } from "./AdminQueue";

const STATUSES: ApplicationStatus[] = ["new", "in_review", "call_booked", "approved", "rejected", "paused", "reverify_due"];
const box = "rounded-2xl border border-line bg-surface p-5";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className={box}>
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export function ReviewForm({ row }: { row: QueueRow }) {
  const { t } = useI18n();
  const { app } = row;
  const rules = RULES[app.type];
  const [vetting, setVetting] = useState<Vetting>(app.vetting);
  const [status, setStatus] = useState<ApplicationStatus>(row.status);
  const [closed, setClosed] = useState(!!row.member?.closed);
  const [saving, setSaving] = useState<"idle" | "saving" | "saved" | "notStored" | "error" | "rule">("idle");
  const decision = useMemo(() => decide(app.type, vetting), [app.type, vetting]);
  const v = vetting;
  const set = (patch: Partial<Vetting>) => setVetting((s) => ({ ...s, ...patch }));
  const p = app.payload as Record<string, unknown>;
  const L = (group: string, key: string) => t(`vetting.${app.type}.${group}.${key}`);

  async function save(outcome?: "admit" | "reject" | "pause") {
    const next: Vetting = outcome
      ? { ...v, decision: { ...v.decision, outcome, decidedAt: new Date().toISOString().slice(0, 10), decidedBy: v.verifiedBy ?? "admin" } }
      : v;
    const nextStatus: ApplicationStatus = outcome === "admit" ? "approved" : outcome === "reject" ? "rejected" : outcome === "pause" ? "paused" : status;
    setSaving("saving");
    const res = await fetch(`/api/admin/applications/${app.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus, vetting: next, ...(row.member ? { memberClosed: closed } : {}) }),
    }).catch(() => null);
    if (!res) return setSaving("error");
    if (res.status === 422) return setSaving("rule");
    if (!res.ok) return setSaving("error");
    const json = await res.json();
    setVetting(next);
    setStatus(nextStatus);
    setSaving(json.stored ? "saved" : "notStored");
  }

  const tri = (key: string) => (
    <div className="inline-flex rounded-full border border-line p-0.5 text-xs">
      {([true, false, null] as const).map((val) => (
        <button
          key={String(val)}
          type="button"
          onClick={() => set({ mustPass: { ...v.mustPass, [key]: val } })}
          className={`rounded-full px-2.5 py-0.5 ${v.mustPass[key] === val ? (val === false ? "bg-clay text-paper" : "bg-ink text-paper") : "text-muted"}`}
        >
          {val === true ? t("common.yes") : val === false ? t("common.no") : t("admin.pending")}
        </button>
      ))}
    </div>
  );

  const suggestionText =
    decision.suggestion === "admit" ? t("admin.suggestAdmit") : decision.suggestion === "reject" ? t("admin.suggestReject") : t("admin.suggestIncomplete");

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/admin" className="text-sm text-muted hover:text-ink">← {t("admin.backToQueue")}</Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold">{row.name}</h1>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[status]}`}>{t(`admin.status.${status}`)}</span>
        {app.sample && <span className="text-xs uppercase tracking-wider text-ochre">{t("admin.sample")}</span>}
      </div>
      <p className="mt-1 text-sm text-muted">
        {t(`types.${app.type}`)} · {t("admin.submitted")} {app.submittedAt}
        {row.member?.verifiedAt && ` · ${t("admin.verifiedOn", { date: row.member.verifiedAt, due: reverifyBy(row.member.verifiedAt) })}`}
      </p>
      <p className="mt-2 text-xs font-semibold uppercase tracking-widest text-clay">{t("admin.private")}</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Section title={t("admin.application")}>
            <dl className="grid gap-x-4 gap-y-1.5 text-sm sm:grid-cols-[12rem_1fr]">
              {Object.entries(p)
                .filter(([k]) => !k.startsWith("character") && k !== "consent" && k !== "locale")
                .map(([k, val]) => (
                  <div key={k} className="contents">
                    <dt className="text-muted">{t(`form.fields.${k}`) === `form.fields.${k}` ? k : t(`form.fields.${k}`)}</dt>
                    <dd className="break-words">
                      {Array.isArray(val)
                        ? val.map((x) => (typeof x === "object" ? Object.values(x as object).join(" · ") : String(x))).join("; ")
                        : String(val ?? "")}
                    </dd>
                  </div>
                ))}
            </dl>
            {app.upload && <p className="mt-3 text-xs text-muted">{t("admin.upload")}: private/{app.upload}</p>}
          </Section>

          {CHARACTER_QUESTIONS[app.type].length > 0 && (
            <Section title={t("admin.characterAnswers")}>
              <p className="mb-3 text-xs text-muted">{t("admin.characterGuide")}</p>
              <div className="space-y-4">
                {CHARACTER_QUESTIONS[app.type].map((q) => (
                  <div key={q}>
                    <p className="text-sm font-medium">{t(`form.questions.${app.type}.${q}`)}</p>
                    <p className="mt-1 whitespace-pre-wrap rounded-lg bg-paper p-3 text-sm">{String(p[q] ?? "—")}</p>
                  </div>
                ))}
              </div>
            </Section>
          )}

          <Section title={t("admin.mustPass")}>
            <ul className="space-y-2">
              {rules.mustPass.map((k) => (
                <li key={k} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span>
                    {L("mustPass", k)}
                    {OPTIONAL_MUST_PASS.has(k) && <span className="text-xs text-muted"> ({t("admin.ifApplicable")})</span>}
                  </span>
                  {tri(k)}
                </li>
              ))}
            </ul>
          </Section>

          {rules.criteria.length > 0 && (
            <Section title={t("admin.scores")}>
              <p className="mb-3 text-xs text-muted">{t("admin.scoreAnchors")}</p>
              <div className="space-y-4">
                {rules.criteria.map((c) => {
                  const s = v.scores[c.key] ?? { score: null, reason: "" };
                  return (
                    <div key={c.key} className="grid gap-2 sm:grid-cols-[12rem_1fr]">
                      <div>
                        <p className="text-sm font-medium">{L("criteria", c.key)}</p>
                        {c.min != null && <p className="text-xs text-muted">{t("admin.minimum", { n: c.min })}</p>}
                        <p className="mt-1 text-[11px] text-muted">{L("anchors", c.key)}</p>
                      </div>
                      <div>
                        <div className="flex flex-wrap gap-1">
                          {Array.from({ length: SCORE_MAX + 1 }, (_, n) => (
                            <button
                              key={n}
                              type="button"
                              aria-pressed={s.score === n}
                              onClick={() => set({ scores: { ...v.scores, [c.key]: { ...s, score: s.score === n ? null : n } } })}
                              className={`h-8 w-8 rounded-lg border text-sm tabular-nums ${s.score === n ? "border-ink bg-ink text-paper" : c.min != null && n < c.min ? "border-line text-clay" : "border-line"}`}
                            >
                              {n}
                            </button>
                          ))}
                        </div>
                        <input
                          value={s.reason}
                          onChange={(e) => set({ scores: { ...v.scores, [c.key]: { ...s, reason: e.target.value } } })}
                          placeholder={t("admin.reasonPlaceholder")}
                          className="mt-2 w-full rounded-lg border border-line bg-paper px-3 py-1.5 text-sm"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Section>
          )}

          <Section title={t("admin.redFlags")}>
            <ul className="space-y-2">
              {rules.redFlags.map((k) => (
                <li key={k}>
                  <label className="flex items-start gap-2.5 text-sm">
                    <input type="checkbox" checked={!!v.redFlags[k]} onChange={(e) => set({ redFlags: { ...v.redFlags, [k]: e.target.checked } })} className="mt-0.5 h-4 w-4 accent-[var(--clay)]" />
                    {L("redFlags", k)}
                  </label>
                </li>
              ))}
            </ul>
            <textarea value={v.redFlagNote} onChange={(e) => set({ redFlagNote: e.target.value })} rows={2} placeholder={t("admin.redFlagNote")} className="mt-3 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm" />
          </Section>

          <Section title={t("admin.call")}>
            <ul className="space-y-2">
              {rules.call.map((k) => (
                <li key={k}>
                  <label className="flex items-start gap-2.5 text-sm">
                    <input type="checkbox" checked={!!v.call[k]} onChange={(e) => set({ call: { ...v.call, [k]: e.target.checked } })} className="mt-0.5 h-4 w-4 accent-[var(--green)]" />
                    {t(`vetting.call.${k}`)}
                  </label>
                </li>
              ))}
            </ul>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="text-sm">
                <span className="text-muted">{t("admin.callDate")}</span>
                <input type="date" value={v.callDate ?? ""} onChange={(e) => set({ callDate: e.target.value || null })} className="mt-1 w-full rounded-lg border border-line bg-paper px-3 py-1.5" />
              </label>
              <label className="text-sm">
                <span className="text-muted">{t("admin.verifiedBy")}</span>
                <input value={v.verifiedBy ?? ""} onChange={(e) => set({ verifiedBy: e.target.value || null })} className="mt-1 w-full rounded-lg border border-line bg-paper px-3 py-1.5" />
              </label>
              <label className="text-sm sm:col-span-2">
                <span className="text-muted">{t("admin.tags")}</span>
                <input
                  value={v.tags.join(", ")}
                  onChange={(e) => set({ tags: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })}
                  className="mt-1 w-full rounded-lg border border-line bg-paper px-3 py-1.5"
                />
              </label>
            </div>
            <label className="mt-3 block text-sm">
              <span className="text-muted">{t("admin.notes")}</span>
              <textarea value={v.notes} onChange={(e) => set({ notes: e.target.value })} rows={4} className="mt-1 w-full rounded-lg border border-line bg-paper px-3 py-2" />
            </label>
          </Section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className={box}>
            <p className="text-xs uppercase tracking-wider text-muted">{t("admin.total")}</p>
            {decision.max > 0 ? (
              <p className="mt-1 font-serif text-4xl font-semibold tabular-nums">
                {decision.total}<span className="text-xl text-muted">/{decision.max}</span>
              </p>
            ) : (
              <p className="mt-1 text-sm text-muted">{t("admin.noScore")}</p>
            )}
            <p className="mt-1 text-xs text-muted">{t(`admin.rule.${app.type}`)}</p>
            <p className={`mt-3 rounded-lg px-3 py-2 text-sm font-medium ${decision.suggestion === "admit" ? "bg-green-soft text-green" : decision.suggestion === "reject" ? "bg-clay-soft text-clay" : "bg-paper text-muted"}`}>
              {suggestionText}
            </p>
            <ul className="mt-2 space-y-1 text-xs text-muted">
              {decision.mustPassFailed.map((k) => <li key={k}>✗ {L("mustPass", k)}</li>)}
              {decision.belowMinimum.map((k) => <li key={k}>✗ {t("admin.belowMin", { name: L("criteria", k) })}</li>)}
              {decision.redFlags.map((k) => <li key={k}>⚑ {L("redFlags", k)}</li>)}
              {decision.mustPassPending.length > 0 && <li>{t("admin.pendingCount", { n: decision.mustPassPending.length })}</li>}
              {decision.max > 0 && decision.scored < rules.criteria.length && <li>{t("admin.unscored", { n: rules.criteria.length - decision.scored })}</li>}
            </ul>
          </div>

          <div className={box}>
            <label className="text-sm">
              <span className="text-muted">{t("admin.statusLabel")}</span>
              <select value={status} onChange={(e) => setStatus(e.target.value as ApplicationStatus)} className="mt-1 w-full rounded-lg border border-line bg-paper px-2 py-1.5">
                {STATUSES.map((s) => <option key={s} value={s}>{t(`admin.status.${s}`)}</option>)}
              </select>
            </label>
            {row.member && (
              <label className="mt-3 flex items-start gap-2 text-sm">
                <input type="checkbox" checked={closed} onChange={(e) => setClosed(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[var(--clay)]" />
                {t("admin.closed")}
              </label>
            )}
            <label className="mt-3 block text-sm">
              <span className="text-muted">{t("admin.decisionReason")}</span>
              <textarea value={v.decision.reason} onChange={(e) => set({ decision: { ...v.decision, reason: e.target.value } })} rows={3} className="mt-1 w-full rounded-lg border border-line bg-paper px-3 py-2" />
            </label>
            {v.decision.outcome && (
              <p className="mt-2 text-xs text-muted">{t("admin.decided", { outcome: t(`admin.outcome.${v.decision.outcome}`), date: v.decision.decidedAt ?? "", by: v.decision.decidedBy ?? "" })}</p>
            )}
            <div className="mt-4 grid grid-cols-3 gap-2">
              <button type="button" disabled={decision.suggestion !== "admit"} onClick={() => save("admit")} className="rounded-full bg-green py-2 text-sm font-medium text-paper disabled:opacity-35" title={decision.suggestion !== "admit" ? t("admin.admitDisabled") : undefined}>
                {t("admin.admit")}
              </button>
              <button type="button" onClick={() => save("pause")} className="rounded-full border border-line py-2 text-sm">{t("admin.pause")}</button>
              <button type="button" onClick={() => save("reject")} className="rounded-full bg-clay py-2 text-sm font-medium text-paper">{t("admin.reject")}</button>
            </div>
            <button type="button" onClick={() => save()} className="mt-2 w-full rounded-full border border-ink/20 py-2 text-sm">{t("admin.saveDraft")}</button>
            {saving !== "idle" && <p className="mt-2 text-xs text-muted" role="status">{t(`admin.saveState.${saving}`)}</p>}
          </div>
        </aside>
      </div>
    </div>
  );
}
