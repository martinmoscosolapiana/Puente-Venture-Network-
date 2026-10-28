"use client";

import { investors } from "@/lib/data";
import { DEMO_INVESTOR_ID, type DemoView } from "@/lib/demo";
import { useI18n } from "@/lib/i18n";
import { demoStartup } from "./FounderView";

const demoInvestor = investors.find((i) => i.id === DEMO_INVESTOR_ID)!;

export function DashboardHeader({ view, onView }: { view: DemoView; onView: (v: DemoView) => void }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {view === "founder" ? (
          <>
            <h1 className="text-3xl font-semibold">{t("app.welcome", { name: demoStartup.founder.split(" ")[0] })}</h1>
            <p className="mt-1 text-muted">{t("app.founderOf", { company: demoStartup.name, city: demoStartup.city })}</p>
          </>
        ) : (
          <>
            <h1 className="text-3xl font-semibold">{t("app.viewingAs", { name: demoInvestor.name })}</h1>
            <p className="mt-1 text-muted">
              {t(`investorTypes.${demoInvestor.investorType}`)} · {demoInvestor.city}
            </p>
          </>
        )}
      </div>
      <div className="flex items-center gap-2 text-sm">
        <span className="text-muted">{t("app.viewAs")}</span>
        <div className="inline-flex rounded-full border border-line bg-surface p-1" role="tablist">
          {(["founder", "investor"] as const).map((v) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={view === v}
              onClick={() => onView(v)}
              data-tour={`view-${v}`}
              className={`rounded-full px-3.5 py-1.5 font-medium transition-colors ${view === v ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}
            >
              {v === "founder" ? t("app.viewFounder") : t("app.viewInvestor")}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
