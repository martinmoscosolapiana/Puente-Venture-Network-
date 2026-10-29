"use client";

import Link from "next/link";
import { use } from "react";
import { StartupProfile } from "@/components/platform/StartupProfile";
import { useStartup } from "@/components/platform/useEntities";
import { useI18n } from "@/lib/i18n";

export default function StartupProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t } = useI18n();
  const s = useStartup(id);
  return (
    <>
      <Link href="/app/investor?view=feed" className="mb-4 inline-block text-sm text-muted hover:text-ink">← {t("platform.backToDiscover")}</Link>
      {s ? <StartupProfile s={s} /> : <p className="text-muted">{t("platform.notFound")}</p>}
    </>
  );
}
