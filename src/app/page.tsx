import { FAQ } from "@/components/landing/faq";
import { FinalCta } from "@/components/landing/final-cta";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { ProfileShowcase } from "@/components/landing/profile-showcase";
import { SectionLinks } from "@/components/landing/section-links";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ProfileShowcase />
      <SectionLinks />
      <HowItWorks />
      <FAQ />
      <FinalCta />
    </>
  );
}
