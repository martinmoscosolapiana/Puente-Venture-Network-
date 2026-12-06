import { redirect } from "next/navigation";

/** Folded into the Radar map. */
export default function Page() {
  redirect("/mapa?tab=empleos&primer=1");
}
