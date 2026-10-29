import { DirectoryProvider } from "@/lib/directory";
import { publicDirectory, tourDirectory } from "@/lib/server/projections";
import { TourPlayer } from "@/components/tour/TourPlayer";

/** The tour shows the logged-in demo view, so it gets sample member data without contact details. */
export default async function TourPage() {
  const [pub, directory] = await Promise.all([publicDirectory(), tourDirectory()]);
  return (
    <DirectoryProvider pub={pub} preset={directory}>
      <TourPlayer directory={directory} />
    </DirectoryProvider>
  );
}
