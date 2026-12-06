import { Container } from "@/components/layout/container";
import { ProfileCard } from "@/components/landing/profile-card";
import { SectionHeading } from "@/components/landing/section-heading";
import { exampleProfiles } from "@/config/profiles";
import { cn } from "@/lib/utils";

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
            description="Five fictional profiles built from the same parts. Scroll the rail sideways to see how far one theme can go."
          />
        </div>
      </Container>

      <div className="mt-10 flex flex-wrap justify-center gap-4 px-6 md:gap-5">
        {exampleProfiles.map((profile, index) => (
          <div
            key={profile.handle}
            className="w-[20rem] sm:w-[22rem]"
          >
            <ProfileCard profile={profile} index={index} className="h-full" />
          </div>
        ))}
      </div>
    </section>
  );
}

