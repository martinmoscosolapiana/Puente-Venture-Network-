"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { PuenteApplyForm, roleFromParam } from "@/components/apply/PuenteApplyForm";
import { Disclaimer } from "@/components/Trust";
import { useI18n } from "@/lib/i18n";

function ApplyInner() {
  const { t } = useI18n();
  const params = useSearchParams();
  const initialRole = roleFromParam(params.get("type"));

  return (
    <>
      <section className="border-b border-line bg-niebla">
        <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
          <h1 className="text-4xl font-bold sm:text-5xl">{t("applyForm.title")}</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted">{t("applyForm.lede")}</p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-10 md:py-12">
        <div className="rounded-3xl border border-line bg-paper p-5 shadow-sm md:p-8">
          <PuenteApplyForm initialRole={initialRole} />
        </div>
        <Disclaimer className="mt-4 text-center text-xs" />
      </section>
    </>
  );
}

export default function ApplyPage() {
  return (
    <Suspense>
      <ApplyInner />
    </Suspense>
  );
}
