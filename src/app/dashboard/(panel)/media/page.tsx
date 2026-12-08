import { redirect } from "next/navigation";

import { MediaLibrary } from "@/components/dashboard/media-library";
import { getSessionProfile } from "@/lib/identity";
import { listMediaAssets } from "@/lib/services/media-service";

export const metadata = {
  title: "Media library",
  robots: { index: false, follow: false },
};

export default async function MediaPage() {
  const profile = await getSessionProfile();
  if (!profile) redirect("/sign-in?redirect_url=/dashboard/media");
  if (!profile.onboarding_completed_at) redirect("/onboarding");

  const assets = await listMediaAssets(profile.id);
  return <MediaLibrary assets={assets} />;
}
