"use client";

import { Pipeline } from "@/components/platform/Pipeline";
import { useI18n } from "@/lib/i18n";

export default function PipelinePage() {
  const { t } = useI18n();
  return (
    <>
      <h1 className="text-3xl font-semibold">{t("platform.nav.pipeline")}</h1>
      <p className="mb-5 mt-1 text-muted">{t("platform.pipelineLede")}</p>
      <Pipeline />
    </>
  );
}
