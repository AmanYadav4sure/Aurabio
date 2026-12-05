import { Customization } from "@/components/landing/customization";
import { Developer } from "@/components/landing/developer";
import { FAQ } from "@/components/landing/faq";
import { Features } from "@/components/landing/features";
import { FinalCta } from "@/components/landing/final-cta";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { InteractivePreview } from "@/components/landing/interactive-preview";
import { MusicSocial } from "@/components/landing/music-social";
import { ProfileExamples } from "@/components/landing/profile-examples";
import { ProfileShowcase } from "@/components/landing/profile-showcase";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ProfileShowcase />
      <InteractivePreview />
      <Features />
      <Customization />
      <MusicSocial />
      <Developer />
      <HowItWorks />
      <ProfileExamples />
      <FAQ />
      <FinalCta />
    </>
  );
}
