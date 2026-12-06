import { Suspense } from "react";
import { JobsHome } from "@/components/radar/JobsHome";

export const metadata = { title: "Startup jobs in Colombia" };

export default function RadarHome() {
  return (
    <Suspense>
      <JobsHome />
    </Suspense>
  );
}
