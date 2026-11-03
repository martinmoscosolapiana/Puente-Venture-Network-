import { Walkthrough } from "@/components/tour/Walkthrough";
import { DirectoryProvider } from "@/lib/directory";
import { publicDirectory } from "@/lib/server/projections";

/** The guided tour. The map uses the public directory; the app scenes use sample data only. */
export default async function TourPage() {
  const pub = await publicDirectory();
  return (
    <DirectoryProvider pub={pub}>
      <Walkthrough />
    </DirectoryProvider>
  );
}
