import type { Metadata } from "next";
import { publicPageMetadata } from "@/lib/page-metadata";

import { LegalPage, LegalSection } from "@/components/shared/legal-page";

export const metadata: Metadata = publicPageMetadata({
  title: "Privacy policy",
  description:
    "What AuraBio collects, where it is stored, which cookies are set and how to have your data removed.",
  alternates: { canonical: "/privacy" },
});

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      updated="7 December 2026"
      intro="AuraBio is in preview. This page lists what the site collects today, why, where it is stored and how to get it removed. It is written to be read, not to protect us."
    >
      <LegalSection title="What we collect">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Account details. If you sign in, Clerk handles your email address
            and the session. We never receive or store your password.
          </li>
          <li>
            Profile content. Handles, links, images and text you add once the
            editor opens are stored so your page can render.
          </li>
          <li>
            Technical logs. Request time, route and status code are kept by the
            hosting provider so the site can run and stay secure.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="What we do not do">
        <ul className="list-disc space-y-2 pl-5">
          <li>No advertising pixels.</li>
          <li>No cross-site trackers and no cookie wall.</li>
          <li>No sale of personal data, to anyone, for any reason.</li>
          <li>
            View counts belong to the owner of that page. They are not pooled
            into a public or shared audience profile.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Where it is stored">
        <p>
          Account records sit with Clerk. Profile data is stored in our
          PostgreSQL database (Neon) and uploaded media in an S3 compatible
          bucket. Each provider processes data in the regions it operates in and
          under its own security program.
        </p>
      </LegalSection>

      <LegalSection title="Cookies">
        <p>
          One session cookie is set by Clerk when you sign in. It keeps you
          signed in and is removed when you sign out or clear site data. No
          analytics or advertising cookies are set.
        </p>
      </LegalSection>

      <LegalSection title="Your choices">
        <ul className="list-disc space-y-2 pl-5">
          <li>Ask for a copy of the data we hold about you.</li>
          <li>Ask for a correction, or for the account to be deleted.</li>
          <li>
            Delete your account from the account menu. Profile rows and uploaded
            media are removed with it.
          </li>
          <li>
            Withdraw consent for future processing at any time by closing the
            account.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Children">
        <p>
          Accounts are for people aged 13 and over. If you believe a child under
          13 has created one, write to us and we will remove it.
        </p>
      </LegalSection>

      <LegalSection title="Changes">
        <p>
          When this policy changes, the date at the top changes with it. Material
          changes are announced in the app before they take effect.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          Questions or requests go to{" "}
          <a
            href="mailto:privacy@aurabio.app"
            className="rounded font-medium text-foreground underline underline-offset-4"
          >
            privacy@aurabio.app
          </a>
          . We answer within 30 days.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
