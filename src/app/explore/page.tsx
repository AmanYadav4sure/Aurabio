import type { Metadata } from "next";

import { ExploreDirectory } from "@/components/explore/explore-directory";
import { PageIntro } from "@/components/landing/page-intro";

export const metadata: Metadata = {
  title: "Explore profiles",
  description:
    "Browse specimen AuraBio profiles by name, handle, role or category. Same parts, different person.",
  alternates: { canonical: "/explore" },
};

export default function ExplorePage() {
  return (
    <>
      <PageIntro
        eyebrow="Explore"
        title={
          <>
            Find a page
            <br />
            that looks like you.
          </>
        }
        description="Five specimen profiles, built from the same parts. Search by name, handle or role, then filter by category to see how far one system stretches."
      />

      <ExploreDirectory />
    </>
  );
}
