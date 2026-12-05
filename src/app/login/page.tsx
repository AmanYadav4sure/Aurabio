import type { Metadata } from "next";

import { ComingSoon } from "@/components/shared/coming-soon";

export const metadata: Metadata = {
  title: "Log in",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  return (
    <ComingSoon
      title="Log in"
      description="Accounts are not connected yet. Sign-in opens when profile creation ships, with passkeys and email links planned."
    />
  );
}
