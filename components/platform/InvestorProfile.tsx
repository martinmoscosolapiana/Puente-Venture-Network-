"use client";

import { AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { IntroModal } from "@/components/app/IntroModal";
import { SECTOR_COLOR } from "@/components/brand/Brand";
import { SampleTag } from "@/components/SampleTag";
import { Disclaimer, VerifiedBadge } from "@/components/Trust";
import { useDemoStore } from "@/lib/demo-store";
import { useI18n } from "@/lib/i18n";
import type { InvestorMemberView } from "@/types";
import { chequeLabel, DemoProfileTag, InvestorAvatar } from "./InvestorCard";

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-paper p-4">
      <p className="text-xs uppercase tracking-wider text-muted">{label}</p>
      <div className="mt-1 text-sm font-medium">{children}</div>
    </div>
  );
}

/** An investor or mentor as founders see them. The a16z demo profile shows only public facts. */
export function InvestorProfile({ inv }: { inv: InvestorMemberView }) {
  const { t, pick, locale } = useI18n();
  const store = useDemoStore();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const ns = t("platform.notStated");
  const accent = inv.demoProfile ? "var(--caribe)" : SECTOR_COLOR[inv.sectors[0] ?? "saas"];

  const send = () => {
    const id = store.contact(inv.id, note, false);
    setOpen(false);
    setNote("");
    router.push(`/app/startup/inbox?c=${id}`);
  };

  return (
    <article className="overflow-hidden rounded-3xl border border-line bg-surface">
      <div className="h-28 sm:h-36" style={{ background: `linear-gradient(120deg, ${accent}, var(--ink))` }} aria-hidden />
      <div className="px-5 pb-6 sm:px-8">
        <div className="relative z-10 -mt-10 flex flex-wrap items-end justify-between gap-4" data-demo="profile-header">
          <span className="rounded-full ring-4 ring-surface">
            <InvestorAvatar inv={inv} size={80} />
          </span>
          <button type="button" onClick={() => setOpen(true)} className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper">
            {t("platform.message")}
          </button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <h1 className="text-3xl font-semibold">{inv.name}</h1>
          {inv.demoProfile ? <DemoProfileTag /> : <><VerifiedBadge verifiedAt={inv.verifiedAt} /><SampleTag /></>}
        </div>
        <p className="mt-1 text-muted">
          {t(`investorKinds.${inv.kind}`)} · {inv.city}
          {inv.country !== "Colombia" && !inv.demoProfile ? `, ${inv.country}` : ""}
          {inv.diaspora && inv.homeCity ? ` · ${t("fields.from")} ${inv.homeCity}` : ""}
        </p>
        {inv.demoProfile && <p className="mt-3 max-w-2xl rounded-xl border border-dashed border-caribe p-3 text-sm text-caribe">{t("platform.demoProfileNote")}</p>}

        <section className="mt-6">
          <h2 className="text-lg font-semibold">{t("platform.thesis")}</h2>
          <p className="mt-2 max-w-2xl">{pick(inv.thesis)}</p>
        </section>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Fact label={t("fields.cheque")}>{inv.invests ? chequeLabel(inv, locale, ns) : t("platform.mentorOnly")}</Fact>
          <Fact label={t("fields.stages")}>{inv.stages.length ? inv.stages.map((s) => t(`stages.${s}`)).join(", ") : ns}</Fact>
          <Fact label={t("fields.sectors")}>{inv.sectors.length ? inv.sectors.map((s) => t(`sectors.${s}`)).join(", ") : ns}</Fact>
          <Fact label={t("fields.leadFollow")}>{inv.members.leadFollow ? t(`leadFollow.${inv.members.leadFollow}`) : ns}</Fact>
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <section>
            <h2 className="text-lg font-semibold">{t("platform.portfolio")}</h2>
            {inv.members.examples.length ? (
              <ul className="mt-3 space-y-2">
                {inv.members.examples.map((e) => (
                  <li key={e.name} className="flex items-center justify-between gap-2 rounded-xl border border-line px-3 py-2 text-sm">
                    <span className="font-medium">{e.name} <span className="text-xs font-normal text-ochre">· {t("platform.fictional")}</span></span>
                    <span className="text-xs text-muted">{t(`sectors.${e.sector}`)} · {t(`stages.${e.stage}`)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted">{ns}</p>
            )}
          </section>
          <section>
            <h2 className="text-lg font-semibold">{t("platform.valueAdd")}</h2>
            <p className="mt-2 text-sm">{pick(inv.members.helpBeyondMoney)}</p>
            {inv.mentoringAreas.length > 0 && <p className="mt-2 text-sm text-muted">{t("fields.mentoringAreas")}: {inv.mentoringAreas.join(", ")}</p>}
            {inv.members.availability && <p className="mt-1 text-sm text-muted">{t("fields.availability")}: {pick(inv.members.availability)}</p>}
          </section>
        </div>
        <Disclaimer className="mt-8" />
      </div>
      <AnimatePresence>{open && <IntroModal name={inv.name} note={note} onNote={setNote} onSend={send} onCancel={() => setOpen(false)} />}</AnimatePresence>
    </article>
  );
}
