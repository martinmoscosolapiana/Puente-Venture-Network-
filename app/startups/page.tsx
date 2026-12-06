import { redirect } from "next/navigation";

/** The startup directory lives on the map page (list first on mobile). */
export default function StartupsIndex() {
  redirect("/mapa");
}
