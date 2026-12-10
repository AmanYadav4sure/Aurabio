import { redirect } from "next/navigation";

import { TemplateLibrary } from "@/components/dashboard/template-library";
import { templateEditorHref, templateFromRequest, templateOnboardingHref } from "@/lib/template-intent";
import { getSessionProfile } from "@/lib/identity";
import { loadProfileDocument } from "@/lib/services/profile-service";
import { listSavedProfileTemplates, listTemplateActivity } from "@/lib/services/template-service";

export const metadata = {
  title: "Profile templates",
  robots: { index: false, follow: false },
};

export default async function DashboardTemplatesPage({ searchParams }: { searchParams: Promise<{ use?: string }> }) {
  const requested = (await searchParams).use;
  const use = templateFromRequest(requested);
  const profile = await getSessionProfile();
  if (!profile) redirect(`/sign-in?redirect_url=${encodeURIComponent(use ? templateEditorHref(use) : "/dashboard/templates")}`);
  if (!profile.onboarding_completed_at) redirect(templateOnboardingHref(use));

  const [document, saved, activity] = await Promise.all([
    loadProfileDocument(profile.clerk_user_id),
    listSavedProfileTemplates(profile.id),
    listTemplateActivity(profile.id),
  ]);
  if (!document) redirect(templateOnboardingHref(use));

  return <TemplateLibrary document={document} saved={saved} activity={activity} initialSelected={use} />;
}
