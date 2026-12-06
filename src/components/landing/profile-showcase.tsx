import { Container } from "@/components/layout/container";
import { ProfileCard } from "@/components/landing/profile-card";
import { SectionHeading } from "@/components/landing/section-heading";
import { exampleProfiles } from "@/config/profiles";

export function ProfileShowcase() {
  return (
    <section
      id="showcase"
      aria-labelledby="showcase-heading"
      className="scroll-mt-20 overflow-x-clip border-b border-border py-12 md:py-16"
    >
      <Container>
        <div id="showcase-heading">
          <SectionHeading
            index="01"
            label="Specimens"
            title={
              <>
                What a link
                <br />
                can hold.
              </>
            }
            description="Five fictional profiles built from the same parts. Each one is a single page you can tune."
          />
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-4 md:gap-5">
          {exampleProfiles.map((profile, index) => (
            <div key={profile.handle} className="w-full max-w-[20rem] sm:max-w-[22rem]">
              <ProfileCard profile={profile} index={index} className="h-full" />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
