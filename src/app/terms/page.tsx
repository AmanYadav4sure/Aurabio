import type { Metadata } from "next";
import { publicPageMetadata } from "@/lib/page-metadata";

import { LegalPage, LegalSection } from "@/components/shared/legal-page";

export const metadata: Metadata = publicPageMetadata({
  title: "Terms and conditions",
  description:
    "The rules for using AuraBio: your account, your content, acceptable use, handles and availability.",
  alternates: { canonical: "/terms" },
});

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms and conditions"
      updated="7 December 2026"
      intro="These terms cover your use of AuraBio. By creating an account or using the site, you agree to them. If you do not, do not use the service."
    >
      <LegalSection title="Your account">
        <ul className="list-disc space-y-2 pl-5">
          <li>You must be at least 13 years old to create an account.</li>
          <li>
            Give accurate details and keep your sign-in method secure. You are
            responsible for activity that happens under your account.
          </li>
          <li>One person per account. Do not share access.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Your content">
        <ul className="list-disc space-y-2 pl-5">
          <li>You own what you upload and write. We do not claim it.</li>
          <li>
            You grant us a limited licence to store, process and display your
            content so your page can be served to visitors.
          </li>
          <li>
            Only upload work you have the right to use. If you use someone
            else&apos;s photo, font or track, get permission first.
          </li>
          <li>
            Removing content from your page removes it from the public site.
            Backups clear on their normal cycle.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Acceptable use">
        <p>Do not use AuraBio to:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Break the law or help someone else break it.</li>
          <li>Harass, threaten or impersonate another person.</li>
          <li>Publish malware, phishing pages or spam.</li>
          <li>Scrape the service, overload it, or probe it for weaknesses.</li>
          <li>Resell the service without a written agreement.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Handles and domains">
        <p>
          Handles are assigned first come, first served. We may reclaim a handle
          that infringes a trademark, impersonates someone, or has been inactive
          for a long period. Custom domains stay yours; you keep control of the
          DNS records that point at us.
        </p>
      </LegalSection>

      <LegalSection title="Availability and changes">
        <p>
          AuraBio is in preview. Features can change, move or be withdrawn while
          it is being built. We aim for high availability but do not promise
          uninterrupted service, and scheduled maintenance may interrupt it.
        </p>
      </LegalSection>

      <LegalSection title="Ending use">
        <p>
          You can delete your account at any time. We can suspend or close an
          account that breaks these terms, and will tell you why unless doing so
          would break the law or expose someone to harm.
        </p>
      </LegalSection>

      <LegalSection title="Liability">
        <p>
          The service is provided as it is. To the extent the law allows, we are
          not liable for indirect losses, lost profits or lost data arising from
          your use of AuraBio. Nothing here limits rights you have under
          consumer law where you live.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          Questions about these terms go to{" "}
          <a
            href="mailto:legal@aurabio.app"
            className="rounded font-medium text-foreground underline underline-offset-4"
          >
            legal@aurabio.app
          </a>
          .
        </p>
      </LegalSection>
    </LegalPage>
  );
}
