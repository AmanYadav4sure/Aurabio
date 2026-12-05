import type { Metadata } from "next";

import { ComingSoon } from "@/components/shared/coming-soon";

export const metadata: Metadata = {
  title: "Explore profiles",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ExplorePage() {
  return (
    <ComingSoon
      title="Explore profiles"
      description="The public directory opens with accounts. Until then, the home page showcases fictional profiles built with the same system."
    />
  );
}
