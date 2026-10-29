"use client";

import { Suspense } from "react";
import { Inbox } from "@/components/platform/Inbox";
import { useI18n } from "@/lib/i18n";

export default function InvestorInbox() {
  const { t } = useI18n();
  return (
    <>
      <h1 className="mb-4 text-3xl font-semibold">{t("platform.nav.inbox")}</h1>
      <Suspense>
        <Inbox />
      </Suspense>
    </>
  );
}
