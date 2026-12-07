import { redirect } from "next/navigation";

import { EditorShell } from "@/components/editor/editor-shell";
import { EDITOR_PANELS, type EditorPanel } from "@/components/editor/editor-state";
import { getSessionProfile } from "@/lib/identity";
import { loadProfileDocument } from "@/lib/services/profile-service";

export const metadata = {
  title: "Editor",
  robots: { index: false, follow: false },
};

export default async function EditorPage({
  searchParams,
}: {
  searchParams: Promise<{ panel?: string }>;
}) {
  const profile = await getSessionProfile();
  if (!profile) redirect("/sign-in?redirect_url=/dashboard/editor");
  if (!profile.onboarding_completed_at) redirect("/onboarding");

  const doc = await loadProfileDocument(profile.clerk_user_id);
  if (!doc) redirect("/onboarding");

  const params = await searchParams;
  const requested = params?.panel;
  const initialPanel: EditorPanel = EDITOR_PANELS.includes(requested as EditorPanel)
    ? (requested as EditorPanel)
    : "profile";

  return <EditorShell initialDoc={doc} initialPanel={initialPanel} />;
}