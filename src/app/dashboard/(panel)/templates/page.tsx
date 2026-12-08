import { redirect } from "next/navigation";

import { TemplateLibrary } from "@/components/dashboard/template-library";
import { getSessionProfile } from "@/lib/identity";
import { loadProfileDocument } from "@/lib/services/profile-service";
import { listSavedProfileTemplates, listTemplateActivity } from "@/lib/services/template-service";

export const metadata = {
  title: "Profile templates",
  robots: { index: false, follow: false },
};

export default async function DashboardTemplatesPage() {
  const profile = await getSessionProfile();
  if (!profile) redirect("/sign-in?redirect_url=/dashboard/templates");
  if (!profile.onboarding_completed_at) redirect("/onboarding");

  const [document, saved, activity] = await Promise.all([
    loadProfileDocument(profile.clerk_user_id),
    listSavedProfileTemplates(profile.id),
    listTemplateActivity(profile.id),
  ]);
  if (!document) redirect("/onboarding");

  return <TemplateLibrary document={document} saved={saved} activity={activity} />;
}
