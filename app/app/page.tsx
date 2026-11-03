"use client";

import { HomeFeed, HomeSidebar } from "@/components/platform/HomeFeed";
import { useDemoStore } from "@/lib/demo-store";
import { useI18n } from "@/lib/i18n";
import { investorById, startupById } from "@/lib/sample-data";

/** Home: the default page after login. A news feed, with deadlines, top matches and intro requests alongside. */
export default function AppHome() {
  const { t } = useI18n();
  const store = useDemoStore();
  const who = store.role === "startup" ? startupById(store.startupId)?.members.founders[0].name.split(" ")[0] : investorById(store.investorId)?.name;

  return (
    <>
      <h1 className="text-3xl font-semibold">{t("feed.hello", { name: who ?? "" })}</h1>
      <p className="mt-1 text-muted">{t("feed.lede")}</p>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <HomeFeed />
        <HomeSidebar role={store.role} />
      </div>
    </>
  );
}
