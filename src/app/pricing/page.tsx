import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/landing/section-heading";
import { SpotlightCard } from "@/components/bits/spotlight-card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PLANS = [
  {
    id: "free",
    name: "Free",
    price: "Free",
    description: "Start building your profile today. No credit card required.",
    features: [
      "1 profile section",
      "Basic customization",
      "Avatar & banner",
      "Social links",
      "Community discovery",
    ],
    cta: "Get started free",
  },
  {
    id: "pro",
    name: "Pro",
    price: "$19/mo",
    description: "Full access to all templates, themes and advanced features.",
    features: [
      "Unlimited sections",
      "All theme presets",
      "Advanced customization",
      "Music player",
      "GitHub integration",
      "Custom domain",
      "Priority support",
    ],
    cta: "Start Pro trial",
  },
] as const;

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Choose the plan that fits your profile. Free to start, Pro for full creative control.",
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="relative isolate overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_18%_-10%,oklch(1_0_0_/_0.55),transparent_58%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grain opacity-[0.06] mix-blend-multiply"
      />

      <Container className="relative py-24 md:py-32">
        <div className="max-w-3xl mx-auto">
          <div className="mx-auto max-w-2xl text-center">
            <h2
              id="pricing-heading"
              className="text-balance font-sans text-[clamp(2rem,4vw,3.5rem)] leading-[1.08] font-semibold tracking-[-0.02em] mb-4"
            >
              Pick your plan
            </h2>
            <p
              className="text-lg text-body-lg leading-relaxed text-muted-foreground mb-10 max-w-2xl mx-auto"
            >
              Start building your personal profile page today. Free to try, Pro
              for full creative control.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PLANS.map((plan) => (
              <div
                key={plan.id}
                className={cn(
                  "rounded-2xl border border-border bg-background p-6 sm:p-8 lg:p-10 hover:bg-surface-raised transition-colors",
                  plan.id === "pro" ? "border-primary/30 bg-primary/5" : "",
                )}
              >
                <div className="mb-4">
                  <span
                    className={cn(
                      "inline-flex items-center gap-2 rounded-md border border-border px-3 py-1.5 text-sm font-medium",
                      plan.id === "free" ? "text-primary/80 bg-primary/5" : "text-primary/60 hover:bg-primary/5",
                    )}
                  >
                    {plan.price}
                    {plan.id === "pro" ? (
                      <span className="text-xs font-medium">/ month</span>
                    ) : null}
                  </span>
                </div>

                <h3 className="font-sans text-[clamp(1.5rem,2.5vw,1.8rem)] leading-[1.06] tracking-[-0.01em] mb-2">
                  {plan.name}
                </h3>

                <p
                  className="text-body-sm leading-relaxed text-muted-foreground mb-6 line-clamp-3"
                >
                  {plan.description}
                </p>

                <ul className="space-y-2 text-left text-sm text-muted-foreground">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <span
                        className="flex-shrink-0 size-3.5 rounded-full bg-primary/10 text-primary/70 flex items-center justify-center"
                      >
                        <ArrowUpRight className="size-1.5" aria-hidden="true" />
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6">
                  <Link
                    href={`/create${plan.id === "pro" ? "?plan=pro" : ""}`}
                    className={cn(
                      buttonVariants({ size: "lg", variant: plan.id === "free" ? "outline" : "default" }),
                      "w-full",
                    )}
                  >
                    {plan.cta}
                    <ArrowUpRight aria-hidden="true" className="size-3.5 ml-2" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}