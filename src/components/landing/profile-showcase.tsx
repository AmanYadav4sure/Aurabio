import { Container } from "@/components/layout/container";
import { ProfileRail } from "@/components/landing/profile-rail";
import { SectionHeading } from "@/components/landing/section-heading";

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

        <ProfileRail />
      </Container>
    </section>
  );
}
