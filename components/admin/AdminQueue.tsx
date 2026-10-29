"use client";

import Link from "next/link";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { decide } from "@/lib/vetting";
import type { QueueRow } from "@/lib/server/admin";
import type { ApplicationStatus, MemberType } from "@/types";

const STATUSES: ApplicationStatus[] = ["new", "in_review", "call_booked", "approved", "rejected", "paused", "reverify_due"];
const TYPES: MemberType[] = ["startup", "investor", "incubator"];

export const STATUS_STYLE: Record<ApplicationStatus, string> = {
  new: "bg-ochre/15 text-ochre",
  in_review: "bg-green-soft text-green",
  call_booked: "bg-green-soft text-green",
  approved: "bg-green text-paper",
  rejected: "bg-clay-soft text-clay",
  paused: "bg-line text-muted",
  reverify_due: "bg-clay text-paper",
};

export function AdminQueue({ rows }: { rows: QueueRow[] }) {
  const { t } = useI18n();
  const [type, setType] = useState<MemberType | "all">("all");
  const [status, setStatus] = useState<ApplicationStatus | "all">("all");
  const shown = rows.filter((r) => (type === "all" || r.app.type === type) && (status === "all" || r.status === status));
  const count = (s: ApplicationStatus) => rows.filter((r) => (type === "all" || r.app.type === type) && r.status === s).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-clay">{t("admin.private")}</p>
          <h1 className="mt-1 text-3xl font-semibold">{t("admin.queueTitle")}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted">{t("admin.export")}:</span>
          {TYPES.map((k) => (
            <a key={k} href={`/api/admin/export?type=${k}`} className="rounded-full border border-line px-3 py-1 text-xs hover:border-ink/30">
              {t(`types.${k}Plural`)} (CSV)
            </a>
          ))}
          <form method="post" action="/api/admin/logout">
            <button type="submit" className="rounded-full px-3 py-1 text-xs text-muted underline">{t("admin.logout")}</button>
          </form>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {(["all", ...TYPES] as const).map((k) => (
          <button key={k} type="button" onClick={() => setType(k)} className={`rounded-full px-3.5 py-1.5 text-sm ${type === k ? "bg-ink text-paper" : "border border-line text-muted"}`}>
            {k === "all" ? t("admin.allTypes") : t(`types.${k}Plural`)}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => setStatus("all")} className={`rounded-full px-3 py-1 text-xs ${status === "all" ? "bg-ink text-paper" : "border border-line text-muted"}`}>
          {t("admin.allStatuses")}
        </button>
        {STATUSES.map((s) => (
          <button key={s} type="button" onClick={() => setStatus(s)} className={`rounded-full px-3 py-1 text-xs ${status === s ? "bg-ink text-paper" : "border border-line text-muted"}`}>
            {t(`admin.status.${s}`)} ({count(s)})
          </button>
        ))}
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-surface text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3">{t("admin.applicant")}</th>
              <th className="px-4 py-3">{t("admin.type")}</th>
              <th className="px-4 py-3">{t("admin.submitted")}</th>
              <th className="px-4 py-3">{t("admin.score")}</th>
              <th className="px-4 py-3">{t("admin.statusLabel")}</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => {
              const d = decide(r.app.type, r.app.vetting);
              return (
                <tr key={r.app.id} className="border-t border-line hover:bg-surface">
                  <td className="px-4 py-3">
                    <Link href={`/admin/review/${r.app.id}`} className="font-medium underline-offset-2 hover:underline">{r.name}</Link>
                    {r.app.sample && <span className="ml-2 text-[10px] uppercase tracking-wider text-ochre">{t("admin.sample")}</span>}
                  </td>
                  <td className="px-4 py-3 text-muted">{t(`types.${r.app.type}`)}</td>
                  <td className="px-4 py-3 text-muted">{r.app.submittedAt}</td>
                  <td className="px-4 py-3 tabular-nums">{d.max ? `${d.total}/${d.max}` : "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[r.status]}`}>{t(`admin.status.${r.status}`)}</span>
                  </td>
                </tr>
              );
            })}
            {shown.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted">{t("admin.emptyQueue")}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
