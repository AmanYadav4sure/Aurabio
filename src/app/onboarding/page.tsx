import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getProfileTheme, getSessionProfile } from "@/lib/identity";
import { AVATAR_OPTIONS, type OnboardingStep } from "@/lib/onboarding";
import { templateEditorHref, templateFromRequest, templateOnboardingHref } from "@/lib/template-intent";

import { OnboardingForm } from "./onboarding-form";

export const metadata: Metadata = {
  title: "Set up your page",
  robots: { index: false, follow: false },
};

function resolveStep(
  requested: string | undefined,
  profile: { username: string | null; category: string | null },
): OnboardingStep {
  const canCategory = Boolean(profile.username);
  const canFinish = canCategory && Boolean(profile.category);

  if (requested === "identity") return "identity";
  if (requested === "category" && canCategory) return "category";
  if (requested === "finish" && canFinish) return "finish";

  if (!profile.username) return "identity";
  if (!profile.category) return "category";
  return "finish";
}

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ step?: string; template?: string }>;
}) {
  const profile = await getSessionProfile();
  const { step, template: requested } = await searchParams;
  const template = templateFromRequest(requested);

  if (!profile) redirect(`/sign-in?redirect_url=${encodeURIComponent(templateOnboardingHref(template, step))}`);
  if (profile.onboarding_completed_at) redirect(templateEditorHref(template));
  const theme = await getProfileTheme(profile.id);

  return (
    <div className="flex w-full justify-center px-4 py-12 md:py-20">
      <OnboardingForm
        step={resolveStep(step, profile)}
        template={template}
        initialValues={{
          username: profile.username ?? "",
          displayName: profile.display_name,
          category: profile.category ?? "developer",
          theme: theme ?? "noir",
          avatarUrl: profile.avatar_url ?? AVATAR_OPTIONS[0].url,
          bio: profile.bio ?? "",
        }}
      />
    </div>
  );
}
