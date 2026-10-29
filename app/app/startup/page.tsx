"use client";

import { StartupCard } from "@/components/platform/StartupCard";
import { StartupProfile } from "@/components/platform/StartupProfile";
import { useStartup } from "@/components/platform/useEntities";
import { useDemoStore } from "@/lib/demo-store";
import { useI18n } from "@/lib/i18n";

const input = "mt-1 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm";

/** The founder's own profile: edit on the left, see it as investors do on the right. Edits live in the demo only. */
export default function StartupProfilePreview() {
  const { t, locale, pick } = useI18n();
  const store = useDemoStore();
  const s = useStartup(store.startupId)!;
  const bi = (text: string, current: { en: string; es: string }) => ({ ...current, [locale]: text });

  return (
    <>
      <h1 className="text-3xl font-semibold">{t("platform.profileTitle")}</h1>
      <p className="mt-1 text-muted">{t("platform.profileLede")}</p>
      <div className="mt-6 grid gap-8 lg:grid-cols-[22rem_1fr]">
        <form className="space-y-4 rounded-3xl border border-line bg-surface p-5 lg:sticky lg:top-28 lg:self-start" onSubmit={(e) => e.preventDefault()}>
          <h2 className="font-semibold">{t("platform.edit")}</h2>
          <label className="block text-sm">
            <span className="font-medium">{t("platform.pitch")}</span>
            <textarea rows={3} maxLength={140} className={input} value={pick(s.description)} onChange={(e) => store.setEdits({ pitch: bi(e.target.value, s.description) })} />
          </label>
          <label className="block text-sm">
            <span className="font-medium">{t("platform.highlight")}</span>
            <input maxLength={40} className={input} value={pick(s.members.highlight)} onChange={(e) => store.setEdits({ highlight: bi(e.target.value, s.members.highlight) })} />
            <span className="mt-1 block text-xs text-muted">{t("platform.highlightHint")}</span>
          </label>
          <fieldset className="text-sm">
            <legend className="font-medium">{t("form.fields.raising")}</legend>
            <div className="mt-2 flex gap-4">
              {[true, false].map((v) => (
                <label key={String(v)} className="flex items-center gap-1.5">
                  <input type="radio" name="raising" checked={s.raising === v} onChange={() => store.setEdits({ raising: v })} className="accent-[var(--green)]" />
                  {v ? t("common.yes") : t("common.no")}
                </label>
              ))}
            </div>
          </fieldset>
          {s.raising && (
            <label className="block text-sm">
              <span className="font-medium">{t("form.fields.roundSizeUSD")}</span>
              <input type="number" min={0} step={10000} className={input} value={s.members.roundSizeUSD ?? ""} onChange={(e) => store.setEdits({ roundSizeUSD: e.target.value ? Number(e.target.value) : null })} />
            </label>
          )}
          <p className="text-xs text-muted">{t("platform.editNote")}</p>
        </form>

        <div className="space-y-6">
          <section>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted">{t("platform.asCard")}</h2>
            <div className="max-w-sm">
              <StartupCard s={s} href="#" />
            </div>
          </section>
          <section>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted">{t("platform.asProfile")}</h2>
            <StartupProfile s={s} preview />
          </section>
        </div>
      </div>
    </>
  );
}
