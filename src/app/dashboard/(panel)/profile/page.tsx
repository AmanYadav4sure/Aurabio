import { redirect } from "next/navigation";

import { ProfileForm } from "./profile-form";
import { getSessionProfile } from "@/lib/identity";
import {
  getProfileDiscovery,
  hasUnpublishedChanges,
  loadProfileDocument,
} from "@/lib/services/profile-service";

export const metadata = {
  title: "Profile",
  robots: { index: false, follow: false },
};

export default async function ProfilePage() {
  const profile = await getSessionProfile();
  if (!profile) redirect("/sign-in?redirect_url=/dashboard/profile");
  if (!profile.onboarding_completed_at) redirect("/onboarding");

  const [doc, discoverable] = await Promise.all([
    loadProfileDocument(profile.clerk_user_id),
    getProfileDiscovery(profile.id),
  ]);
  if (!doc) redirect("/onboarding");

  const unpublishedChanges = profile.is_published
    ? await hasUnpublishedChanges(profile.id, doc)
    : false;

  return (
    <div className="space-y-6">
      <header>
        <p className="font-mono text-[10px] tracking-[0.18em] text-[#52604e] uppercase">
          Profile
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#141710] md:text-3xl">
          Manage your profile
        </h1>
        <p className="mt-1 text-sm text-[#52604e]">
          Edit your handle, details, avatar, banner, visibility and publishing.
        </p>
      </header>
      <ProfileForm
        profile={{
          username: profile.username,
          display_name: profile.display_name,
          is_published: profile.is_published,
          is_visible: profile.is_visible,
          discoverable,
          hasUnpublishedChanges: unpublishedChanges,
        }}
        doc={{
          headline: doc.headline,
          bio: doc.bio,
          category: doc.category,
          avatarUrl: doc.avatarUrl,
          bannerUrl: doc.bannerUrl,
        }}
      />
    </div>
  );
}