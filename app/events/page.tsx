"use client";

import { PageHero } from "@/components/PageHero";
import { Events } from "@/components/site/Sections";
import { useI18n } from "@/lib/i18n";

export default function EventsPage() {
  const { t } = useI18n();
  return (
    <>
      <PageHero title={t("site.events.title")} lede={t("site.events.lede")} />
      <Events heading={false} />
    </>
  );
}
