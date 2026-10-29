import { redirect } from "next/navigation";

/** The startup search now lives in the App view (investor side). */
export default function Page() {
  redirect("/app/investor?view=feed");
}
