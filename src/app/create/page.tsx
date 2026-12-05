import type { Metadata } from "next";

import { ComingSoon } from "@/components/shared/coming-soon";

export const metadata: Metadata = {
  title: "Create profile",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CreateProfilePage() {
  return (
    <ComingSoon
      title="Create your profile"
      description="The profile editor is being built. Soon you will be able to claim a handle, pick a theme and publish your page without touching code."
    />
  );
}
