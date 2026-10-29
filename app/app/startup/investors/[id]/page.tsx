"use client";

import Link from "next/link";
import { use } from "react";
import { InvestorProfile } from "@/components/platform/InvestorProfile";
import { useInvestor } from "@/components/platform/useEntities";
import { useI18n } from "@/lib/i18n";

export default function InvestorProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t } = useI18n();
  const inv = useInvestor(id);
  return (
    <>
      <Link href="/app/startup/investors" className="mb-4 inline-block text-sm text-muted hover:text-ink">← {t("platform.backToInvestors")}</Link>
      {inv ? <InvestorProfile inv={inv} /> : <p className="text-muted">{t("platform.notFound")}</p>}
    </>
  );
}
