import { redirect } from "next/navigation";

/** The investor search now lives in the App view (startup side). */
export default function Page() {
  redirect("/app/startup/investors");
}
