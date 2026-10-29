"use client";

import { Suspense, useMemo } from "react";
import { DirectorySearch } from "@/components/search/DirectorySearch";
import { IncubatorCard } from "@/components/search/ProfileCards";
import { useDirectory } from "@/lib/directory";
import { incubatorSpecs } from "@/lib/filter-specs";
import { useI18n } from "@/lib/i18n";

function IncubatorSearch() {
  const { t } = useI18n();
  const { members } = useDirectory();
  const items = useMemo(() => members?.incubators ?? [], [members]);
  const specs = useMemo(() => incubatorSpecs(t, items), [t, items]);
  return <DirectorySearch kind="incubators" title={t("search.incubatorsTitle")} items={items} specs={specs} renderItem={(p) => <IncubatorCard p={p} />} />;
}

export default function Page() {
  return (
    <Suspense>
      <IncubatorSearch />
    </Suspense>
  );
}
