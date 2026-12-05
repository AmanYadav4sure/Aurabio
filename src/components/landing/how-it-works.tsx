import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/landing/section-heading";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const steps = [
  {
    number: "01",
    title: "Claim it",
    detail: `Reserve the handle you want. The preview works now; accounts and the editor open next.`,
  },
  {
    number: "02",
    title: "Tune it",
    detail:
      "Choose a theme, add links, sound and media, then adjust the type, color and spacing.",
  },
  {
    number: "03",
    title: "Send it",
    detail: `Put ${siteConfig.profileDomain}/yourname in a bio, deck or message. Every change keeps the same address.`,
  },
] as const;

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-20 border-b border-border py-(--spacing-section)"
    >
      <Container>
        <div id="how-it-works-heading">
          <SectionHeading
            index="07"
            label="Process"
            title={
              <>
                Claim it.
                <br />
                Tune it.
                <br />
                Send it.
              </>
            }
            description="Three moves from a name to a page you can put anywhere."
          />
        </div>

        <ol className="mt-12 grid border-t border-border md:grid-cols-3">
          {steps.map((step, index) => (
            <li
              key={step.number}
              data-reveal
              className={cn(
                "border-b border-border py-8 md:border-r md:border-b-0 md:px-7",
                index === 0 && "md:pl-0",
                index === steps.length - 1 && "md:border-r-0 md:pr-0",
              )}
            >
              <span className="text-outline font-display text-[clamp(5rem,10vw,9rem)] leading-none">
                {step.number}
              </span>
              <h3 className="mt-5 font-display text-3xl leading-none tracking-[-0.02em]">
                {step.title}
              </h3>
              <p className="mt-3 max-w-xs text-body-sm leading-6 text-muted-foreground">
                {step.detail}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex items-center gap-4 font-mono text-[9px] tracking-[0.18em] text-muted-foreground uppercase">
          <span>Result</span>
          <span aria-hidden="true" className="h-px flex-1 bg-border" />
          <span className="text-foreground">
            {siteConfig.profileDomain}/yourname
          </span>
        </div>
      </Container>
    </section>
  );
}
